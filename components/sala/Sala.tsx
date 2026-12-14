"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { f1, fechaColombia, horaColombia, miles, textoDinero } from "@/lib/formato";
import { armarFlujo, type EtapaId } from "@/lib/flujo";
import { avance, armarKpis, estadoKpi, fmtKpi, type Kpi } from "@/lib/kpis";
import { medir } from "@/lib/medir";
import { PAISES, type Est } from "@/lib/paises";
import { type GuiaQuieta, barrasDiarias, desglose, guiasQuietas, pedidosPorPlataforma, etiquetaDia, novedadesUrgentes, paisTieneCifra } from "@/lib/sala-datos";
import { useLineaODemo } from "@/lib/demo";
import { PLATAFORMAS, resumenPlataforma, type Plataforma } from "@/lib/plataformas";
import { Movimientos } from "@/components/sala/Movimientos";

const Globo = dynamic(() => import("@/components/sala/Globo"), {
  ssr: false,
  loading: () => <p className="h-espera">Cargando el globo…</p>,
});
const Camiones = dynamic(() => import("@/components/sala/Camiones"), { ssr: false });

const TODOS = PAISES.map((p) => p.nombre);
const ANILLOS = ["despacho", "entrega", "devolucion", "novedad"] as const;
const HEXAGONOS = ["resueltas", "dias", "recaudo", "flete"] as const;
const ETAPAS: { id: EtapaId; nombre: string }[] = [
  { id: "montaje", nombre: "Montaje" },
  { id: "despachado", nombre: "Despacho" },
  { id: "transito", nombre: "En transportadora" },
  { id: "novedad", nombre: "Novedad" },
  { id: "cierre", nombre: "Entregado o devuelto" },
  { id: "recaudo", nombre: "Recaudo" },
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
  const [token, setToken] = useState(0);
  const [kpi, setKpi] = useState<string | null>(null);
  const [etapa, setEtapa] = useState<EtapaId | null>(null);
  const [movil, setMovil] = useState(false);
  const [distancia, setDistancia] = useState(0);
  const [reloj, setReloj] = useState("");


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

  const elegir = (siguiente: string) => {
    setPais(siguiente);
    setToken((n) => n + 1);
    setKpi(null);
    setEtapa(null);
  };

  const kpis = useMemo(() => (pais ? armarKpis(pais, "Todas", linea.bolsa) : []), [pais, linea.bolsa]);
  const medida = useMemo(() => (pais && linea.bolsa ? medir(linea.bolsa, pais, "Todas") : null), [pais, linea.bolsa]);
  const encendidos = useMemo(
    () => PAISES.filter((p) => paisTieneCifra(armarKpis(p.nombre, "Todas", linea.bolsa), false)).map((p) => p.nombre),
    [linea.bolsa],
  );
  const flujo = useMemo(() => armarFlujo(linea.bolsa, pais ?? "Todos", "Todas"), [linea.bolsa, pais]);
  const barras = useMemo(() => barrasDiarias(linea.bolsa, pais ?? "Todos"), [linea.bolsa, pais]);
  const lineas = useMemo(() => pedidosPorPlataforma(linea.bolsa, pais ?? "Todos"), [linea.bolsa, pais]);
  const urgentes = useMemo(() => novedadesUrgentes(linea.bolsa, pais ?? "Todos"), [linea.bolsa, pais]);
  const quietas = useMemo(() => guiasQuietas(linea.bolsa, "Todos"), [linea.bolsa]);
  const detalle = useMemo(() => (pais && kpi ? desglose(linea.bolsa, pais, kpi) : null), [linea.bolsa, pais, kpi]);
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
      </header>

      <Alarmas quietas={quietas} />

      <Plataformas bolsa={linea.bolsa} />
      <Movimientos bolsa={linea.bolsa} demo={linea.demo} pais={pais} />

      <div className="sala-grid">
        <aside className="vidrio h-lado">
          <h2>Pedidos por plataforma</h2>
          {lineas ? <LineasPlataforma serie={lineas} /> : <p>Pendiente de datos.</p>}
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
          <h2>Novedades urgentes</h2>
          {urgentes == null ? <p>Pendiente de datos.</p> : urgentes.length === 0 ? <p>No hay novedades abiertas.</p> : (
            <ul className="h-lista">
              {urgentes.map((f) => <li key={f.nombre}><b>{f.nombre}</b><span>{f.texto}</span></li>)}
            </ul>
          )}
          <div className="h-marketing">
            <h2>VALE Marketing</h2>
            <p>Asesor comercial, aparte de los asistentes de país. No entra al ranking.</p>
            <p className="h-pend">Pendiente de datos</p>
            <p>La meta de referencia es 20 % o más de conversión. No hay una medición cargada.</p>
          </div>
        </aside>

        <section className="sala-globo vidrio" data-distancia={distancia.toFixed(2)}>
          <Globo
            pais={pais}
            token={token}
            encendidos={TODOS}
            arcos={TODOS.filter((n) => n !== "Colombia")}
            movil={movil}
            onPais={elegir}
            onDistancia={setDistancia}
          />
          <p className="h-ayuda">Gire con el dedo o el ratón. Pellizco o rueda para acercar. Toque un país.</p>
          <div className="h-paises">
            {PAISES.map((p) => (
              <button key={p.nombre} className={pais === p.nombre ? "h-pais h-pais-on" : "h-pais"} data-pais={p.nombre} onClick={() => elegir(p.nombre)}>
                {p.bandera} {p.nombre}
              </button>
            ))}
          </div>
        </section>

        <aside className="vidrio h-lado">
          <h2>{info ? `${info.bandera} VALE ${info.nombre}` : "Asesor del país"}</h2>
          {!pais && <p>Toque un país del globo para abrir su panel.</p>}
          {pais && !encendidos.includes(pais) && <p className="h-pend">Pendiente de datos para {pais}.</p>}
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
        </aside>
      </div>

      <section className="vidrio h-proceso">
        <h2>Proceso</h2>
        <p className="h-nota">El camión que recorre la línea es la animación. El número de cada etapa es el conteo real.</p>
        {!movil && (
          <div className="h-camiones">
            <Camiones indice={Math.max(0, ETAPAS.findIndex((e) => e.id === etapa))} />
          </div>
        )}
        <div className="h-etapas">
          {ETAPAS.map((def) => {
            const e = flujo.find((x) => x.id === def.id);
            const activo = etapa === def.id;
            return (
              <button key={def.id} className={activo ? "h-etapa h-etapa-on" : "h-etapa"} onClick={() => setEtapa(activo ? null : def.id)}>
                {movil && <i className="h-camion-css" />}
                <b>{e?.ahora == null ? "Pendiente de datos" : miles(e.ahora)}</b>
                <span>{def.nombre}</span>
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

function Plataformas({ bolsa }: { bolsa: ReturnType<typeof useLineaODemo>["bolsa"] }) {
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

type GrupoAlarma = { clave: string; pais: string; transportadora: string; guias: GuiaQuieta[]; novedad: number; quietas: number; maxDias: number };

function Alarmas({ quietas }: { quietas: GuiaQuieta[] | null }) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const grupos = useMemo(() => {
    const mapa = new Map<string, GrupoAlarma>();
    for (const q of quietas ?? []) {
      const clave = `${q.pais}|${q.transportadora}`;
      const g = mapa.get(clave) ?? { clave, pais: q.pais, transportadora: q.transportadora, guias: [], novedad: 0, quietas: 0, maxDias: 0 };
      g.guias.push(q);
      if (q.novedad) g.novedad += 1; else g.quietas += 1;
      g.maxDias = Math.max(g.maxDias, Math.floor(q.dias));
      mapa.set(clave, g);
    }
    return [...mapa.values()].sort((x, y) => y.novedad - x.novedad || y.guias.length - x.guias.length);
  }, [quietas]);
  const grupo = grupos.find((g) => g.clave === abierta) ?? null;
  const total = quietas?.length ?? 0;
  const novedades = (quietas ?? []).filter((q) => q.novedad).length;

  return (
    <section className={`vidrio h-alarma-caja ${total > 0 ? "h-alarma-on" : ""}`}>
      <div className="h-alarma-cabeza">
        <span className="h-sirena" aria-hidden="true" />
        <div>
          <h2>{quietas == null ? "Alarma de guías: pendiente de datos" : total === 0 ? "Sin alarmas: ninguna guía quieta" : `Alarma: ${total} guías quietas`}</h2>
          <p className="h-nota">Todos los países. Cuenta las guías con novedad y las que siguen sin entregar después de 5 días en Colombia o 7 en los demás. Toque una tarjeta para ver sus guías.</p>
        </div>
        {total > 0 && (
          <div className="h-alarma-totales">
            <span className="h-cuenta-novedad"><b>{novedades}</b> con novedad</span>
            <span className="h-cuenta-quieta"><b>{total - novedades}</b> sin entregar</span>
          </div>
        )}
      </div>
      {grupos.length > 0 && (
        <div className="h-alarma-grupos">
          {grupos.map((g) => (
            <button key={g.clave} className={`h-alarma ${g.novedad > 0 ? "h-alarma-novedad" : ""} ${abierta === g.clave ? "h-alarma-abierta" : ""}`} onClick={() => setAbierta(abierta === g.clave ? null : g.clave)}>
              <span className="h-alarma-luz" aria-hidden="true" />
              <span className="h-alarma-numero">{g.guias.length}</span>
              <span className="h-alarma-titulo">{g.pais} · {g.transportadora}</span>
              <span className="h-alarma-detalle">{g.novedad} con novedad · {g.quietas} sin entregar</span>
              <span className="h-alarma-detalle">La más vieja lleva {g.maxDias} días</span>
            </button>
          ))}
        </div>
      )}
      {grupo && (
        <ul className="h-alertas">
          {grupo.guias.map((f, i) => (
            <li key={`${f.nombre}-${i}`} className={f.novedad ? "h-alerta-novedad" : undefined}>
              <div className="h-alerta-arriba">
                <span className="h-alerta-dias"><b>{Math.floor(f.dias)}</b> días</span>
                <span className="h-alerta-estado">{f.novedad ? "Con novedad" : "Sin entregar"}</span>
              </div>
              <b className="h-alerta-guia">{f.nombre}</b>
              <span className="h-alerta-donde">{f.ciudad}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
