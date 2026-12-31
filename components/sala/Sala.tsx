"use client";

import { Bandera } from "@/components/Bandera";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { f1, fechaColombia, horaColombia, miles, textoDinero } from "@/lib/formato";
import { armarFlujo, type EtapaId } from "@/lib/flujo";
import { avance, armarKpis, estadoKpi, fmtKpi, type Kpi } from "@/lib/kpis";
import { medir } from "@/lib/medir";
import { PAGINA_PAIS, PAISES, type Est } from "@/lib/paises";
import { barrasDiarias, desglose, pedidosPorPlataforma, etiquetaDia, novedadesUrgentes } from "@/lib/sala-datos";
import { useLineaODemo } from "@/lib/demo";
import { PLATAFORMAS, resumenPlataforma, type Plataforma } from "@/lib/plataformas";
import { Movimientos } from "@/components/sala/Movimientos";
import { Bienvenida } from "@/components/sala/Bienvenida";
import { ResumenMes } from "@/components/sala/ResumenMes";
import { plataformaPorId } from "@/lib/plataformas";
import { plataformasDe } from "@/lib/plataformas-pais";
import { soloPlataforma } from "@/lib/resumen-mes";
import { cifrasDe, flotaDe } from "@/lib/transportadoras";
import "./portada.css";

const Globo = dynamic(() => import("@/components/sala/Globo"), {
  ssr: false,
  loading: () => <p className="h-espera">Cargando el globo…</p>,
});
const Flota = dynamic(() => import("@/components/sala/Flota"), {
  ssr: false,
  loading: () => <p className="h-espera">Preparando los camiones…</p>,
});

const TODOS = PAISES.map((p) => p.nombre);
const ANILLOS = ["despacho", "entrega", "devolucion", "novedad"] as const;
const HEXAGONOS = ["resueltas", "dias", "recaudo", "flete"] as const;
const ETAPAS: { id: EtapaId; nombre: string; color: string }[] = [
  { id: "recibido", nombre: "Pedidos recibidos", color: "#60a5fa" },
  { id: "confirmado", nombre: "Confirmados", color: "#818cf8" },
  { id: "despachado", nombre: "Guía creada", color: "#c084fc" },
  { id: "transito", nombre: "En transportadora", color: "#22d3ee" },
  { id: "novedad", nombre: "Con novedad", color: "#fbbf24" },
  { id: "cierre", nombre: "Entregado o devuelto", color: "#34d399" },
  { id: "recaudo", nombre: "Por recaudar", color: "#f472b6" },
];

const COLOR: Record<Est, string> = {
  verde: "#34d399",
  amarillo: "#fbbf24",
  rojo: "#fb7185",
  pendiente: "#64748b",
};

export function Sala() {
  const linea = useLineaODemo();
  const [pais, setPais] = useState<string | null>(null);
  const [kpi, setKpi] = useState<string | null>(null);
  const [etapa, setEtapa] = useState<EtapaId | null>(null);
  const [movil, setMovil] = useState(false);
  const [reloj, setReloj] = useState("");
  const [camion, setCamion] = useState<string | null>(null);
  const [plataforma, setPlataforma] = useState("todas");


  useEffect(() => {
    const aplicar = () => setMovil(window.innerWidth < 800);
    aplicar();
    window.addEventListener("resize", aplicar);
    return () => window.removeEventListener("resize", aplicar);
  }, []);

  useEffect(() => {
    const tick = () => setReloj(`${fechaColombia()} · ${horaColombia()}`);
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const elegir = (siguiente: string | null) => {
    setPais(siguiente);
    setCamion(null);
    if (!plataformasDe(siguiente).includes(plataforma)) setPlataforma("todas");
    setKpi(null);
    setEtapa(null);
  };

  const plataformas = plataformasDe(pais);
  const nombrePlat = plataforma === "todas" ? null : plataformaPorId(plataforma)?.nombre ?? plataforma;
  // Lo que se ve del proceso y de los indicadores, con la plataforma elegida.
  const bolsa = useMemo(() => soloPlataforma(linea.bolsa, plataforma), [linea.bolsa, plataforma]);
  const kpis = useMemo(() => {
    if (!pais) return [];
    const lista = armarKpis(pais, "Todas", bolsa);
    // El respaldo histórico no está separado por plataforma: con filtro solo valen las cifras en vivo.
    return plataforma === "todas" ? lista : lista.map((k) => (k.enVivo ? k : { ...k, valor: null }));
  }, [pais, bolsa, plataforma]);
  const medida = useMemo(() => (pais && bolsa ? medir(bolsa, pais, "Todas") : null), [pais, bolsa]);
  const flujo = useMemo(() => armarFlujo(bolsa, pais ?? "Todos", "Todas"), [bolsa, pais]);
  const barras = useMemo(() => barrasDiarias(linea.bolsa, pais ?? "Todos"), [linea.bolsa, pais]);
  const lineas = useMemo(() => pedidosPorPlataforma(linea.bolsa, pais ?? "Todos"), [linea.bolsa, pais]);
  const urgentes = useMemo(() => novedadesUrgentes(linea.bolsa, pais ?? "Todos"), [linea.bolsa, pais]);
  const detalle = useMemo(() => (pais && kpi ? desglose(bolsa, pais, kpi) : null), [bolsa, pais, kpi]);
  const flota = useMemo(() => flotaDe(pais), [pais]);
  const cifrasCamion = useMemo(() => (camion ? cifrasDe(linea.bolsa, camion, pais) : null), [linea.bolsa, camion, pais]);
  // Guías que van en camino a cada país: es el número junto a su nombre en el globo.
  const enCamino = useMemo(() => {
    const m: Record<string, number> = {};
    for (const g of linea.bolsa?.guias ?? []) if (g.estado === "en_transito" || g.estado === "en_oficina" || g.estado === "con_novedad") m[g.pais] = (m[g.pais] ?? 0) + 1;
    return m;
  }, [linea.bolsa]);
  const etapaAbierta = flujo.find((e) => e.id === etapa) ?? null;
  const info = PAISES.find((p) => p.nombre === pais);

  const vivo = linea.estado === "en_vivo" ? "En vivo" : linea.estado === "conectando" ? "Conectando" : "Sin conexión";
  const maxBarra = Math.max(1, ...(barras ?? []).map((b) => b.guias));

  return (
    <main className="sala">
      <header className="h-cabeza vidrio">
        <div>
          <p className="h-ojo">VALESTORETEAM · SALA DE CONTROL</p>
          <h1>Logística en vivo</h1>
        </div>
        <p className={`h-vivo ${linea.estado}`}>{vivo}. {linea.nota}</p>
        <p className="h-reloj">{reloj}</p>
        <nav className="h-irs" aria-label="Secciones">
          <a className="h-ir" href="/calculadora">Calculadora de rentabilidad</a>
          <a className="h-ir" href="/fletes">Fletes mes a mes</a>
          <a className="h-ir" href="/mi-operacion">Mi operación</a>
        </nav>
      </header>

      <Bienvenida />

      <div className="po-escena">
        <section className="sala-globo vidrio">
          <Globo
            pais={pais}
            encendidos={TODOS}
            arcos={TODOS.filter((n) => n !== "Colombia")}
            movil={movil}
            cifras={enCamino}
            onPais={(p) => elegir(p === pais ? null : p)}
          />
          <p className="po-ayuda">Toque un país: cambian los camiones y las cifras.</p>
        </section>

        <section className="vidrio po-flota">
          <header>
            <h2>{info ? <><Bandera pais={info.nombre} /> {info.nombre}</> : "Todos los países"}</h2>
            {pais && PAGINA_PAIS[pais] && <a className="po-abrir" href={PAGINA_PAIS[pais]}>Abrir el tablero de {pais}</a>}
            {pais && <button type="button" className="po-todos" onClick={() => elegir(null)}>Ver todos los países</button>}
          </header>
          <Flota clave={pais ?? "todos"} flota={flota} elegido={camion} movil={movil} onElegir={setCamion} />
          {camion && (
            <div className="po-ficha" role="status">
              <b>{camion}</b>
              {!cifrasCamion ? <p>Sin conexión con la base.</p> : cifrasCamion.guias === 0 ? <p>Todavía no hay guías de {camion}{pais ? ` en ${pais}` : ""}.</p> : (
                <dl>
                  <div><dt>Guías</dt><dd>{miles(cifrasCamion.guias)}</dd></div>
                  <div><dt>En camino</dt><dd>{miles(cifrasCamion.camino)}</dd></div>
                  <div><dt>Con novedad</dt><dd>{miles(cifrasCamion.novedad)}</dd></div>
                  <div><dt>Entregadas</dt><dd>{miles(cifrasCamion.entregadas)}</dd></div>
                  <div><dt>Devueltas</dt><dd>{miles(cifrasCamion.devueltas)}</dd></div>
                </dl>
              )}
            </div>
          )}
          <div className="po-marcas" role="group" aria-label={`Transportadoras de ${pais ?? "varios países"}`}>
            {flota.map((t) => (
              <button key={t.nombre} type="button" aria-pressed={camion === t.nombre} style={{ ["--c" as string]: t.marca }} onClick={() => setCamion(camion === t.nombre ? null : t.nombre)}>
                {t.nombre}
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="vidrio h-proceso">
        <div className="po-cab">
          <h2>Proceso · {pais ?? "Todos los países"}{nombrePlat && ` · ${nombrePlat}`}</h2>
          {plataformas.length > 1 && (
            <div className="h-mov-filtros" role="group" aria-label="Plataforma">
              {["todas", ...plataformas].map((id) => (
                <button key={id} type="button" aria-pressed={plataforma === id} className={plataforma === id ? "on" : ""} style={{ ["--c" as string]: plataformaPorId(id)?.color ?? "#e2e8f0" }} onClick={() => setPlataforma(id)}>
                  {id === "todas" ? "Todas" : plataformaPorId(id)?.nombre ?? id}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="po-etapas">
          {ETAPAS.map((def) => {
            const e = flujo.find((x) => x.id === def.id);
            const activo = etapa === def.id;
            return (
              <button key={def.id} type="button" aria-pressed={activo} style={{ ["--c" as string]: def.color }} onClick={() => setEtapa(activo ? null : def.id)}>
                <span>{def.nombre}</span>
                {e?.ahora == null ? <small>Sin datos todavía</small> : <b>{miles(e.ahora)}</b>}
              </button>
            );
          })}
        </div>
        {etapaAbierta && (
          <div className="h-detalle">
            <p>{etapaAbierta.nota}</p>
            {etapaAbierta.piezas.length === 0 ? <p>Pendiente de datos: no hay pedidos en esta etapa.</p> : (
              <div className="h-tabla">
                <div className="h-fila h-fila-cabeza"><span>Número</span><span>Ciudad</span><span>Transportadora</span><span>Días</span><span>Valor</span></div>
                {etapaAbierta.piezas.slice(0, 40).map((p) => (
                  <div key={p.clave} className="h-fila">
                    <span>{p.numero}</span>
                    <span>{p.ciudad || "sin ciudad"}</span>
                    <span>{p.transportadora || "sin transportadora"}</span>
                    <span>{p.dias == null ? "sin días" : f1(p.dias)}</span>
                    <span>{p.valor == null ? "sin valor" : textoDinero(p.valor, p.moneda)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {pais && (
        <section className="vidrio h-proceso po-kpis">
          <div className="po-cab"><h2>Cómo va {pais}{nombrePlat && ` con ${nombrePlat}`}</h2></div>
          {pais && (
            <div className="h-kpis">
              {ANILLOS.map((id) => {
                const k = kpis.find((x) => x.id === id);
                return k ? <Medidor key={id} k={k} forma="anillo" abierto={kpi === id} onClick={() => setKpi(kpi === id ? null : id)} /> : null;
              })}
              {HEXAGONOS.map((id) => {
                if (id === "recaudo" || id === "flete") {
                  return <Extra key={id} id={id} abierto={kpi === id} onClick={() => setKpi(kpi === id ? null : id)} medida={medida} devolucion={kpis.find((x) => x.id === "devolucion") ?? null} />;
                }
                const k = kpis.find((x) => x.id === id);
                return k ? <Medidor key={id} k={k} forma="hex" abierto={kpi === id} onClick={() => setKpi(kpi === id ? null : id)} /> : null;
              })}
            </div>
          )}
          {detalle && (
            <div className="h-detalle">
              <p>{detalle.nota}</p>
              {detalle.transportadoras.length === 0 && detalle.ciudades.length === 0 ? <p>Pendiente de datos por transportadora y por ciudad.</p> : (
                <>
                  {detalle.transportadoras.map((f) => <p key={f.nombre}><b>{f.nombre}.</b> {f.texto}</p>)}
                  {detalle.ciudades.map((f) => <p key={`c-${f.nombre}`}><b>{f.nombre}.</b> {f.texto}</p>)}
                </>
              )}
            </div>
          )}
        </section>
      )}

      <ResumenMes bolsa={linea.bolsa} pais={pais} />
      <Movimientos bolsa={linea.bolsa} demo={linea.demo} pais={pais} elegida={plataforma} onPlataforma={setPlataforma} />

      <section className="vidrio h-tableros">
        <h2>Tableros por país</h2>
        <p>Toque un país para pegar una dirección o una novedad y ver su cobertura.</p>
        <div className="h-tableros-fila">
          {PAISES.filter((p) => PAGINA_PAIS[p.nombre]).map((p) => (
            <a key={p.nombre} className="h-tablero-pais" href={PAGINA_PAIS[p.nombre]}>
              <Bandera pais={p.nombre} alto="34px" />
              <b>{p.nombre}</b>
              <span>Abrir</span>
            </a>
          ))}
          {PAISES.filter((p) => !PAGINA_PAIS[p.nombre]).map((p) => (
            <div key={p.nombre} className="h-tablero-pais h-tablero-pronto">
              <Bandera pais={p.nombre} alto="34px" />
              <b>{p.nombre}</b>
              <span>En preparación</span>
            </div>
          ))}
        </div>
      </section>

      <Plataformas bolsa={linea.bolsa} />

      <section className="vidrio h-proceso po-resto">
        <div>
          <h2>Pedidos por plataforma</h2>
          {lineas ? <LineasPlataforma serie={lineas} /> : <p>Pendiente de datos.</p>}
        </div>
        <div>
          <h2>Guías por día</h2>
          {barras ? (
            <div className="h-barras" aria-label="Guías creadas por día">
              {barras.map((b) => (
                <div key={b.fecha} className="h-barra">
                  <span style={{ height: `${Math.max(8, (b.guias / maxBarra) * 100)}%` }} />
                  <small>{etiquetaDia(b.fecha)}</small>
                  <b>{b.guias}</b>
                </div>
              ))}
            </div>
          ) : <p>Pendiente de datos.</p>}
        </div>
        <div>
          <h2>Novedades urgentes</h2>
          {urgentes == null ? <p>Pendiente de datos.</p> : urgentes.length === 0 ? <p>No hay novedades abiertas.</p> : (
            <ul className="h-lista">
              {urgentes.map((f) => <li key={f.nombre}><b>{f.nombre}</b><span>{f.texto}</span></li>)}
            </ul>
          )}
        </div>
          <div className="h-marketing">
            <h2>VALE Marketing</h2>
            <p>Asesor comercial, aparte de los asistentes de país. No entra al ranking.</p>
            <p className="h-pend">Pendiente de datos</p>
            <p>La meta de referencia es 20 % o más de conversión. No hay una medición cargada.</p>
          </div>
      </section>
    </main>
  );
}

function Medidor({ k, forma, abierto, onClick }: { k: Kpi; forma: "anillo" | "hex"; abierto: boolean; onClick: () => void }) {
  const estado = k.valor == null ? "pendiente" : estadoKpi(k);
  const lleno = k.valor == null ? 0 : avance(k);
  const texto = k.valor == null ? "Pendiente de datos" : fmtKpi(k, k.valor);
  return (
    <button className={`h-medidor h-${forma} ${abierto ? "h-abierto" : ""}`} onClick={onClick} style={{ ["--c" as string]: COLOR[estado] }}>
      {forma === "anillo" ? <Anillo lleno={lleno} /> : <span className="h-hex-fondo" />}
      <b>{texto}</b>
      <span>{k.nombre}</span>
      <small>Meta: {k.metaTxt}</small>
    </button>
  );
}

function Extra({
  id,
  abierto,
  onClick,
  medida,
  devolucion,
}: {
  id: "recaudo" | "flete";
  abierto: boolean;
  onClick: () => void;
  medida: ReturnType<typeof medir> | null;
  devolucion: Kpi | null;
}) {
  const hay = id === "recaudo" ? !!medida && medida.recaudoPendiente > 0 : !!medida && medida.hayFlete;
  const texto = !hay || !medida
    ? "Pendiente de datos"
    : textoDinero(id === "recaudo" ? medida.recaudoPendiente : medida.fletePerdido, medida.moneda);
  const estado: Est = !hay ? "pendiente" : id === "flete" && devolucion?.valor != null ? estadoKpi(devolucion) : "pendiente";
  return (
    <button className={`h-medidor h-hex ${abierto ? "h-abierto" : ""}`} onClick={onClick} style={{ ["--c" as string]: COLOR[estado] }}>
      <span className="h-hex-fondo" />
      <b>{texto}</b>
      <span>{id === "recaudo" ? "Recaudo pendiente" : "Fletes perdidos"}</span>
      <small>{id === "recaudo" ? "Meta de días: 15 o menos" : "Color según la devolución"}</small>
    </button>
  );
}

function Anillo({ lleno }: { lleno: number }) {
  const largo = 2 * Math.PI * 28;
  return (
    <svg viewBox="0 0 80 80" className="h-aro" aria-hidden="true">
      <circle cx="40" cy="40" r="28" />
      <circle cx="40" cy="40" r="28" strokeDasharray={`${largo * lleno} ${largo}`} />
    </svg>
  );
}

function LineasPlataforma({ serie }: { serie: { fecha: string; mastershop: number; effi: number }[] }) {
  const ancho = 300, alto = 110, m = 6;
  const max = Math.max(1, ...serie.map((f) => Math.max(f.mastershop, f.effi)));
  const x = (i: number) => m + (i * (ancho - 2 * m)) / Math.max(1, serie.length - 1);
  const y = (v: number) => alto - m - (v * (alto - 2 * m)) / max;
  const camino = (k: "mastershop" | "effi") => serie.map((f, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(f[k]).toFixed(1)}`).join(" ");
  const total = (k: "mastershop" | "effi") => serie.reduce((a, f) => a + f[k], 0);
  const hoy = serie[serie.length - 1];
  return (
    <div className="h-lineas" aria-label="Pedidos por día de Mastershop y de Effi, últimos 30 días">
      <svg viewBox={`0 0 ${ancho} ${alto}`} preserveAspectRatio="none">
        <path d={camino("effi")} className="h-linea-effi" />
        <path d={camino("mastershop")} className="h-linea-ms" />
        <circle cx={x(serie.length - 1)} cy={y(hoy.mastershop)} r="3.5" className="h-punto-ms" />
      </svg>
      <div className="h-leyenda">
        <span><i className="h-ms" /> Mastershop: {total("mastershop")} pedidos (hoy {hoy.mastershop})</span>
        <span><i className="h-effi" /> Effi: {total("effi")} pedidos (hoy {hoy.effi})</span>
      </div>
      <small>Últimos 30 días · {serie[0].fecha.slice(5)} a {hoy.fecha.slice(5)}</small>
    </div>
  );
}

export function Plataformas({ bolsa }: { bolsa: ReturnType<typeof useLineaODemo>["bolsa"] }) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const resumenes = useMemo(() => PLATAFORMAS.map((p) => ({ p, r: resumenPlataforma(bolsa, p) })), [bolsa]);
  const sel = resumenes.find((x) => x.p.id === abierta) ?? null;
  return (
    <section className="vidrio h-plataformas">
      <h2>Plataformas</h2>
      <div className="h-plat-fila">
        {resumenes.map(({ p, r }) => {
          const hay = !!r && (r.pedidos > 0 || r.guias > 0);
          return (
            <button
              key={p.id}
              className={`h-plat ${abierta === p.id ? "h-plat-on" : ""} ${hay ? "" : "h-plat-apagada"}`}
              style={{ ["--c" as string]: p.color }}
              onClick={() => setAbierta(abierta === p.id ? null : p.id)}
            >
              <span className="h-plat-logo" style={{ background: p.fondo }}>
                <LogoPlataforma p={p} />
              </span>
              <b>{!r ? "…" : hay ? `${miles(p.campo === "plataforma" ? r.pedidos : r.guias)} ${p.campo === "plataforma" ? "pedidos" : "guías"}` : "Pendiente de datos"}</b>
              <small>{p.tipo} · {p.paises}</small>
              {r && <MiniSerie serie={r.serie} color={p.color} />}
            </button>
          );
        })}
      </div>
      {sel && sel.r && <DetallePlataforma p={sel.p} r={sel.r} />}
    </section>
  );
}

function LogoPlataforma({ p }: { p: Plataforma }) {
  const [falla, setFalla] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFalla(true);
  }, []);
  if (falla) return <em style={{ color: "#0f172a" }}>{p.nombre}</em>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={`/api/logo/${p.id}`} alt={`Logo de ${p.nombre}`} onError={() => setFalla(true)} />;
}

function MiniSerie({ serie, color }: { serie: number[]; color: string }) {
  const max = Math.max(1, ...serie);
  const d = serie.map((v, i) => `${i ? "L" : "M"}${((i * 100) / (serie.length - 1)).toFixed(1)},${(28 - (v * 24) / max).toFixed(1)}`).join(" ");
  return (
    <svg className="h-plat-serie" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} style={{ stroke: color, filter: `drop-shadow(0 0 3px ${color})` }} />
    </svg>
  );
}

function DetallePlataforma({ p, r }: { p: Plataforma; r: NonNullable<ReturnType<typeof resumenPlataforma>> }) {
  const datos: [string, number][] = [
    ["Pedidos", r.pedidos],
    ["Pedidos de hoy", r.pedidosHoy],
    ["Guías", r.guias],
    ["Novedades abiertas", r.novedadesAbiertas],
    ["Entregadas", r.entregadas],
    ["Devueltas", r.devueltas],
  ];
  return (
    <div className="h-plat-detalle" style={{ ["--c" as string]: p.color }}>
      <div className="h-plat-cifras">
        {datos.map(([n, v]) => (
          <div key={n}><b>{miles(v)}</b><span>{n}</span></div>
        ))}
      </div>
      <p>
        {p.nombre}: {r.ultima ? `último movimiento ${r.ultima.slice(0, 16).replace("T", " ")}.` : "todavía no hay movimientos en la base."}
        {p.campo === "transportadora" ? " Se cuenta por las guías que llevan esta transportadora." : ""}
      </p>
      {r.porPais.length > 0 && (
        <ul className="h-lista">
          {r.porPais.map((f) => <li key={f.pais}><b>{f.pais}</b><span>{miles(f.pedidos)} pedidos · {miles(f.guias)} guías</span></li>)}
        </ul>
      )}
    </div>
  );
}
