"use client";

import { DireccionChile } from "@/components/tablero/direccion-chile";
import { NovedadesChile } from "@/components/tablero/novedades-chile";
import { useState } from "react";
import bodegasCo from "@/data/bodegas-co.json";
import oficinasJson from "@/data/oficinas.json";
import { useT } from "@/components/tablero/contexto";
import { FlujoProceso } from "@/components/tablero/flujo";
import { Anillo, Barras, Caja, Pastilla, Pendiente } from "@/components/tablero/piezas";
import { diasCR, entregaTile, filtrarTiles, GRUPOS, grupoTile, infoTransportadora, PROMESA_TXT, PROMESAS, REGISTROS, TILES, TRANSPORTADORAS_CR, diasTile } from "@/lib/cobertura";
import { f1, fechaCorta, miles, sinTilde, textoDinero } from "@/lib/formato";
import {
  ALERTAS_UNM,
  bonoPais,
  BODEGAS_UNM,
  cajaColombia,
  conteoPais,
  DESPACHO_RESPALDO,
  estadoKpi,
  estTramo,
  fmtKpi,
  kpiDe,
  kpisPorPais,
  nomTramo,
  reglasPais,
  tramoAlto,
  tramoCan,
  tramoDev,
  UNMERCO,
  armarKpis,
} from "@/lib/kpis";
import { medir, transportadorasVivas } from "@/lib/medir";
import { colorDeTasa, COLOR_TR, NOMBRE_EST, PAISES, paisPorNombre, type Est } from "@/lib/paises";

const DIAS = [[60, 48], [117, 85], [106, 72], [134, 96], [96, 70]];
const COLUMNAS = ["Envía", "Servientrega", "Coordinadora", "99 Minutos", "Domina", "Interrapidísimo"];

function transportadorasActuales(pais: string, bolsa: ReturnType<typeof useT>["bolsa"]): string[] {
  const info = paisPorNombre(pais);
  if (!info) return [];
  const vivas = bolsa ? transportadorasVivas(bolsa, pais) : [];
  return [...info.transp, ...vivas.filter((v) => !info.transp.includes(v) && v !== "Todas")];
}

export function VistaResumen() {
  return <FlujoProceso />;
}

export function VistaDespacho() {
  const { pais, bolsa, elegirPais, abrir, setVista } = useT();
  const [dia, setDia] = useState(-1);
  const info = paisPorNombre(pais);
  const diasOperacion = (() => {
    if (!bolsa) return [] as [number, number, string][];
    const mapa = new Map<string, [number, number]>();
    for (const p of bolsa.pedidos) {
      if ((pais !== "Todos" && p.pais !== pais) || !p.fecha_pedido) continue;
      const actual = mapa.get(p.fecha_pedido) ?? [0, 0];
      actual[0] += 1;
      mapa.set(p.fecha_pedido, actual);
    }
    for (const g of bolsa.guias) {
      if ((pais !== "Todos" && g.pais !== pais) || !g.fecha_creacion) continue;
      const actual = mapa.get(g.fecha_creacion) ?? [0, 0];
      actual[1] += 1;
      mapa.set(g.fecha_creacion, actual);
    }
    return [...mapa.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-12).map(([fecha, par]) => [par[0], par[1], fecha] as [number, number, string]);
  })();
  const planilla = bolsa?.despacho.filter((d) => pais === "Todos" || d.pais === pais) ?? [];
  const dias = diasOperacion.length
    ? diasOperacion
    : planilla.length
      ? planilla.map((d) => [d.pedidos_recibidos ?? 0, d.guias_creadas ?? 0, d.fecha] as [number, number, string])
      : pais === "Todos" || pais === "Colombia"
        ? DIAS.map((d, i) => [d[0], d[1], DESPACHO_RESPALDO[i]?.fecha ?? `2026-03-0${i + 1}`] as [number, number, string])
        : [];

  if (pais !== "Todos" && pais !== "Colombia" && dias.length === 0) {
    return (
      <div className="seccion">
        <h2>Despacho y montaje · {info?.bandera} {pais}</h2>
        <div className="rejilla">
          <Pendiente titulo="Despacho diario" texto={`Pendiente de datos para ${pais}`} onClick={() => abrir({ titulo: "Despacho", texto: "La planilla diaria de respaldo solo existe de Colombia, del 1 al 5 de marzo de 2026." })} />
          {reglasPais(pais).map((r) => (
            <Caja key={r.n} onClick={() => abrir({ titulo: r.n, texto: `${r.v}. ${r.d}` })}>
              <div style={{ fontWeight: 800, marginTop: 8 }}>{r.i} {r.n}</div>
              <div className="kpi-valor" style={{ fontSize: 22 }}>{r.v}</div>
            </Caja>
          ))}
        </div>
      </div>
    );
  }

  const maxP = Math.max(150, ...dias.map((d) => d[0]));
  return (
    <div className="seccion">
      <h2>Despacho diario contra la meta del 95 %</h2>
      <p className="ayuda">{diasOperacion.length ? "Últimos días con movimiento, leídos de pedidos y guías de la base. Clic en un día." : planilla.length ? "Planilla diaria guardada en la base. Clic en un día." : "Respaldo: planilla del equipo, 1 al 5 de marzo de 2026. Del 6 al 30 esa hoja no tiene datos reales. Clic en un día."}</p>
      <div className="rejilla-2">
        <div className="panel">
          <h2>Pedidos y guías</h2>
          <svg width="100%" viewBox={`0 0 ${Math.max(560, dias.length * 110)} 260`}>
            {dias.map((d, i) => {
              const alto = 180 / maxP;
              return (
                <g key={d[2]} style={{ cursor: "pointer" }} opacity={dia >= 0 && dia !== i ? 0.4 : 1} onClick={() => { setDia(dia === i ? -1 : i); const pct = d[0] ? (100 * d[1]) / d[0] : 0; abrir({ titulo: fechaCorta(d[2]), texto: `${d[0]} pedidos recibidos, ${d[1]} guías creadas, ${d[0] - d[1]} sin guía. Despacho ${f1(pct)} %. Meta: 95 % o más.` }); }}>
                  <rect x={50 + i * 100} y={210 - d[0] * alto} width={28} height={d[0] * alto} rx={6} fill="#818cf8" />
                  <rect x={82 + i * 100} y={210 - d[1] * alto} width={28} height={d[1] * alto} rx={6} fill="#f472b6" />
                  <text x={80 + i * 100} y={232} fontSize={12} textAnchor="middle" fill="#9eb4ce">{fechaCorta(d[2]).split(" ").slice(0, 2).join(" ")}</text>
                </g>
              );
            })}
          </svg>
          <div className="nota"><b style={{ color: "#818cf8" }}>■</b> Pedidos recibidos · <b style={{ color: "#f472b6" }}>■</b> Guías creadas</div>
        </div>
        <div className="panel">
          <h2>Porcentaje por día</h2>
          <Barras
            max={100}
            meta={{ v: 95, txt: "meta 95 %" }}
            alClic={(nombre) => { const i = dias.findIndex((d) => fechaCorta(d[2]) === nombre); setDia(i); }}
            items={dias.map((d) => {
              const pct = d[0] ? (100 * d[1]) / d[0] : 0;
              return { nombre: fechaCorta(d[2]), valor: pct, txt: `${f1(pct)} %`, color: pct >= 95 ? "#34d399" : pct >= 90 ? "#fbbf24" : "#fb7185", det: `${d[1]} guías de ${d[0]} pedidos.` };
            })}
          />
        </div>
      </div>
      <div className="rejilla" style={{ marginTop: 12 }}>
        <Caja onClick={() => abrir({ titulo: "Sin cobertura, referencia histórica", texto: "Noviembre de 2024: 6 de 181 pedidos (3,3 %). Abril: 17 de 129 (13,2 %). Datos parciales y viejos, sin meta oficial." })}>
          <div style={{ fontWeight: 800, marginTop: 8 }}>Pedidos no montados por cobertura</div>
          <div className="kpi-valor" style={{ fontSize: 22 }}>3,3 % y 13,2 %</div>
          <div className="nota">Referencia histórica, no es la medición de hoy.</div>
        </Caja>
        {PAISES.map((p) => (
          <Caja key={p.nombre} onClick={() => { elegirPais(p.nombre); setVista("transportadoras"); abrir({ titulo: p.nombre, texto: `Montaje en ${p.plataforma}.` }); }}>
            <div style={{ fontWeight: 800 }}>{p.bandera} {p.nombre}</div>
            <div style={{ marginTop: 6 }}>{p.plataforma}</div>
          </Caja>
        ))}
      </div>
    </div>
  );
}

export function VistaEntregas() {
  const { pais, tr, bolsa, elegirPais, setTr, abrir } = useT();
  const esTodos = pais === "Todos";
  if (esTodos) {
    const ents = kpisPorPais("entrega", bolsa).filter((x) => x.kpi.valor != null);
    const dias = kpisPorPais("dias", bolsa).filter((x) => x.kpi.valor != null);
    const sin = PAISES.filter((p) => kpiDe(p.nombre, "entrega", bolsa).valor == null && kpiDe(p.nombre, "dias", bolsa).valor == null);
    return (
      <div className="seccion">
        <h2>Entregas y tiempos · Todos los países</h2>
        <div className="rejilla-2">
          <div className="panel">
            <h2>Efectividad de entrega</h2>
            <Barras max={100} meta={{ v: 95, txt: "meta 95 %" }} alClic={(n) => { const p = PAISES.find((x) => n.includes(x.nombre)); if (p) elegirPais(p.nombre); }} items={ents.map((x) => ({ nombre: `${paisPorNombre(x.pais)?.bandera} ${x.pais}`, valor: x.kpi.valor ?? 0, txt: `${f1(x.kpi.valor ?? 0)} %`, color: estadoKpi(x.kpi) === "rojo" ? "#fb7185" : estadoKpi(x.kpi) === "amarillo" ? "#fbbf24" : "#34d399", sub: x.kpi.fuente.includes("Unmerco") ? "Unmerco" : "Effi", det: x.kpi.fuente }))} />
          </div>
          <div className="panel">
            <h2>Días promedio</h2>
            <Barras max={10} meta={{ v: 5, txt: "meta 5 días" }} alClic={(n) => { const p = PAISES.find((x) => n.includes(x.nombre)); if (p) elegirPais(p.nombre); }} items={dias.map((x) => ({ nombre: `${paisPorNombre(x.pais)?.bandera} ${x.pais}`, valor: x.kpi.valor ?? 0, txt: `${f1(x.kpi.valor ?? 0)} días`, color: estadoKpi(x.kpi) === "rojo" ? "#fb7185" : estadoKpi(x.kpi) === "amarillo" ? "#fbbf24" : "#34d399", det: x.kpi.fuente }))} />
            <div className="fila-controles" style={{ marginTop: 8 }}>{sin.map((p) => <button key={p.nombre} className="chip" onClick={() => elegirPais(p.nombre)}>{p.bandera} {p.nombre}</button>)}</div>
            <p className="nota">Esos países no tienen tiempos ni tasa de entrega en el material.</p>
          </div>
        </div>
      </div>
    );
  }

  const um = UNMERCO.find((u) => u.pais === pais);
  const k = armarKpis(pais, tr, bolsa);
  const entrega = k.find((x) => x.id === "entrega")!;
  const dias = k.find((x) => x.id === "dias")!;
  const c = conteoPais(tr === "Todas" || pais !== "Colombia" ? "Todas" : tr);
  const partes = pais === "Colombia" && c && c.entregados != null && c.devueltos != null && !entrega.enVivo
    ? [{ v: c.entregados, c: "#34d399", n: "Entregadas" }, { v: c.devueltos, c: "#fb7185", n: "Devueltas" }, { v: Math.max(0, (c.total ?? 0) - c.entregados - c.devueltos), c: "#64748b", n: "Otras" }]
    : um && (um.pedidos ?? 0) >= 10 && tr === "Todas"
      ? [{ v: um.entrega ?? 0, c: "#34d399", n: "Entregados" }, { v: um.devolucion ?? 0, c: "#fb7185", n: "Devueltos" }, { v: Math.max(0, 100 - (um.entrega ?? 0) - (um.devolucion ?? 0)), c: "#64748b", n: "Otros estados" }]
      : null;

  return (
    <div className="seccion">
      <h2>Entregas y tiempos · {paisPorNombre(pais)?.bandera} {pais}</h2>
      <div className="rejilla-2">
        {partes ? (
          <div className="panel">
            <h2>{pais === "Colombia" ? `${c?.total ?? ""} guías` : `${miles(um?.pedidos ?? 0)} pedidos`}</h2>
            <Anillo centro={pais === "Colombia" ? String(c?.total ?? "") : `${f1(um?.entrega ?? 0)}%`} sub={pais === "Colombia" ? "guías" : "entrega"} partes={partes} alElegir={(n) => abrir({ titulo: n, texto: entrega.fuente })} />
            <p className="nota">{entrega.fuente}</p>
          </div>
        ) : (
          <Pendiente titulo="Efectividad de entrega" texto={entrega.valor == null ? entrega.pend : fmtKpi(entrega, entrega.valor)} onClick={() => abrir({ titulo: "Entrega", texto: entrega.fuente })} />
        )}
        <div className="panel">
          <h2>Días de entrega</h2>
          {dias.valor == null ? <p>{dias.fuente}</p> : <div className="kpi-valor">{fmtKpi(dias, dias.valor)}</div>}
          {pais === "Costa Rica" && (
            <Barras max={10} meta={{ v: 5, txt: "meta 5 días" }} sel={tr === "Todas" ? undefined : tr} alClic={setTr} items={TRANSPORTADORAS_CR.map((n) => {
              const d = diasCR(n);
              return { nombre: n, valor: d?.dias ?? 0, txt: d ? `${f1(d.dias)} días` : "sin dato", color: !d ? "#64748b" : d.dias <= 5 ? "#34d399" : d.dias <= 7 ? "#fbbf24" : "#fb7185", sub: d ? `${miles(d.n)} entregas` : undefined };
            })} />
          )}
          <p className="nota">{dias.fuente}</p>
        </div>
      </div>
      {(PROMESAS[pais] ?? []).filter((x) => tr === "Todas" || tr === x.tr).map((x) => (
        <div key={x.tr} className="panel" style={{ marginTop: 12 }}>
          <h2>{x.tr}</h2>
          <Barras max={Math.max(...x.items.map((i) => i[1]))} items={x.items.map((i) => ({ nombre: i[0], valor: i[1], txt: `${miles(i[1])} poblados`, color: COLOR_TR[x.tr] ?? "#22d3ee", det: x.txt }))} alClic={(n) => abrir({ titulo: `${x.tr}: ${n}`, texto: x.txt })} />
        </div>
      ))}
      <div className="rejilla" style={{ marginTop: 12 }}>
        {(PROMESA_TXT[pais] ?? [["Tiempos", `Pendiente de datos para ${pais}.`]]).map(([titulo, texto]) => (
          <Caja key={titulo} estado={PROMESA_TXT[pais] ? undefined : "pendiente"} onClick={() => abrir({ titulo, texto })}>
            <div style={{ fontWeight: 800, marginTop: 8 }}>{titulo}</div>
            <p className="nota">{texto}</p>
          </Caja>
        ))}
      </div>
    </div>
  );
}

export function VistaNovedades() {
  const { pais, tr, bolsa, elegirPais, setTr, abrir } = useT();
  if (pais === "Todos") {
    const lista = kpisPorPais("devolucion", bolsa).filter((x) => x.kpi.valor != null).sort((a, b) => (b.kpi.valor ?? 0) - (a.kpi.valor ?? 0));
    const sin = PAISES.filter((p) => kpiDe(p.nombre, "devolucion", bolsa).valor == null);
    return (
      <div className="seccion">
        <h2>Devoluciones · Todos los países</h2>
        <p className="ayuda">Meta: menos del 10 %. Las novedades guía por guía solo están medidas en el historial de Colombia.</p>
        <div className="panel">
          <Barras max={40} meta={{ v: 10, txt: "meta menos del 10 %" }} alClic={(n) => { const p = PAISES.find((x) => n.includes(x.nombre)); if (p) elegirPais(p.nombre); }} items={lista.map((x) => ({ nombre: `${paisPorNombre(x.pais)?.bandera} ${x.pais}`, valor: x.kpi.valor ?? 0, txt: `${f1(x.kpi.valor ?? 0)} %`, color: estadoKpi(x.kpi) === "rojo" ? "#fb7185" : estadoKpi(x.kpi) === "amarillo" ? "#fbbf24" : "#34d399", det: x.kpi.fuente }))} />
        </div>
        <div className="fila-controles" style={{ marginTop: 10 }}>{sin.map((p) => <button key={p.nombre} className="chip" onClick={() => elegirPais(p.nombre)}>Pendiente: {p.bandera} {p.nombre}</button>)}</div>
      </div>
    );
  }
  const dev = armarKpis(pais, tr, bolsa).find((k) => k.id === "devolucion")!;
  const nov = armarKpis(pais, tr, bolsa).find((k) => k.id === "novedad")!;
  return (
    <div className="seccion">
      <h2>Novedades y devoluciones · {pais}</h2>
      <div className="rejilla-2">
        <div className="panel">
          <h2>Devolución</h2>
          {dev.valor == null ? <p>{dev.fuente}</p> : <div className="kpi-valor" style={{ color: estadoKpi(dev) === "rojo" ? "#fb7185" : undefined }}>{fmtKpi(dev, dev.valor)}</div>}
          {pais === "Colombia" && (
            <Barras max={40} sel={tr} meta={{ v: 10, txt: "meta menos del 10 %" }} alClic={setTr} items={["Interrapidísimo", "Coordinadora", "Envía", "Domina"].map((n) => {
              const h = conteoPais(n);
              const v = h && h.entregados != null && h.devueltos != null && h.entregados + h.devueltos > 0 ? (100 * h.devueltos) / (h.entregados + h.devueltos) : 0;
              return { nombre: n, valor: v, txt: `${f1(v)} %`, color: v < 10 ? "#34d399" : v < 15 ? "#fbbf24" : "#fb7185", sub: `${h?.devueltos ?? 0} devueltas` };
            })} />
          )}
          <p className="nota">{dev.fuente} {ALERTAS_UNM[pais] ?? ""}</p>
        </div>
        <div className="panel">
          <h2>Pedidos con novedad</h2>
          {nov.valor == null ? <p>{nov.pend}</p> : <div className="kpi-valor">{fmtKpi(nov, nov.valor)}</div>}
          <p className="nota">{nov.fuente}</p>
          {pais === "Colombia" && (
            <Caja ejemplo onClick={() => abrir({ titulo: "Ejemplo de plantilla", texto: "1 de enero de 2023: 38 novedades, 25 solucionadas, 5 retenidas y 8 no solucionadas. Es un ejemplo de la plantilla, no un recuento de hoy." })}>
              <div style={{ fontWeight: 800, marginTop: 8 }}>Resultado del día de ejemplo</div>
              <Anillo tam={140} centro="38" sub="novedades" partes={[{ v: 25, c: "#34d399", n: "Solucionadas" }, { v: 5, c: "#fbbf24", n: "Retenidas" }, { v: 8, c: "#fb7185", n: "No solucionadas" }]} />
            </Caja>
          )}
        </div>
      </div>
      <div className="rejilla" style={{ marginTop: 12 }}>
        {[
          ["Novedades resueltas", "95 % o más", "Novedades cerradas con resultado ÷ novedades del período."],
          ["Nuevo intento logrado", "60 % o más de las contactadas", "Entre las novedades en las que se contactó al cliente, las que terminan con un nuevo intento."],
          ["Primer contacto", "El mismo día", "Segundo intento en la mañana y en la tarde si no hubo respuesta."],
          ["Redireccionados", "Las tres coincidencias", "Mismo producto, mismo valor y misma ciudad. No se fuerza otra ciudad."],
        ].map(([n, m, d]) => (
          <Caja key={n} estado="pendiente" onClick={() => abrir({ titulo: n, texto: `${m}. ${d} Pendiente de datos para ${pais}: no hay medición de este protocolo.` })}>
            <div style={{ fontWeight: 800, marginTop: 8 }}>{n}</div>
            <div className="nota">Meta: {m}</div>
          </Caja>
        ))}
      </div>
      {pais === "Chile" && <NovedadesChile />}
    </div>
  );
}

export function VistaTransportadoras() {
  const { pais, tr, bolsa, elegirPais, setTr, abrir, setVista } = useT();
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(40);
  if (pais === "Todos") {
    return (
      <div className="seccion">
        <h2>Transportadoras locales por país</h2>
        <p className="ayuda">Cada país usa solo las suyas. Clic para entrar al país.</p>
        <div className="rejilla">
          {PAISES.map((p) => (
            <Caja key={p.nombre} estado={p.pendTransp ? "pendiente" : undefined} onClick={() => elegirPais(p.nombre)}>
              <div style={{ fontSize: 26 }}>{p.bandera}</div>
              <div style={{ fontWeight: 800 }}>{p.nombre}</div>
              <div className="nota">{p.pendTransp ? `Pendiente de datos para ${p.nombre}: el dueño las pasará cuando se las entreguen.` : p.transp.join(" · ")}</div>
            </Caja>
          ))}
        </div>
      </div>
    );
  }
  const info = paisPorNombre(pais)!;
  const lista = transportadorasActuales(pais, bolsa);
  const q = sinTilde(busca);
  const oficinas = oficinasJson.filter((o) => (tr === "Todas" || o.transportadora === tr) && (!q || sinTilde(`${o.nombre} ${o.ciudad} ${o.departamento} ${o.direccion}`).includes(q)));
  return (
    <div className="seccion">
      <h2>Transportadoras de {info.bandera} {pais}</h2>
      <p className="ayuda">Fuente: {info.fuenteTr}. Clic en una transportadora para filtrar todo el tablero.</p>
      {info.pendTransp && lista.length === 0 ? (
        <Pendiente titulo="Transportadoras" texto={`Pendiente de datos para ${pais}`} onClick={() => abrir({ titulo: pais, texto: info.falta })} />
      ) : (
        <div className="rejilla">
          {lista.map((n) => {
            const hist = pais === "Colombia" ? conteoPais(n) : undefined;
            const lineas = hist
              ? [`${hist.total} guías en Effi`, hist.efectividad != null ? `Entrega ${f1(hist.efectividad)} %` : "Sin efectividad", hist.dias != null ? `${f1(hist.dias)} días` : "Sin días", hist.flete != null ? `Flete promedio ${miles(hist.flete)} COP` : "Sin flete"]
              : infoTransportadora(pais, n);
            return (
              <Caja key={n} activo={tr === n} onClick={() => { setTr(tr === n ? "Todas" : n); abrir({ titulo: n, texto: lineas.join("\n") }); }}>
                <div style={{ fontWeight: 800, color: COLOR_TR[n] ?? "white", marginTop: 6 }}>{n}</div>
                <div className="nota">{lineas[0]}</div>
              </Caja>
            );
          })}
        </div>
      )}
      <Caja estado="pendiente" onClick={() => abrir({ titulo: `Lo que falta en ${pais}`, texto: info.falta })}>
        <div style={{ fontWeight: 800, marginTop: 8 }}>Lo que falta</div>
        <div className="nota">{info.falta}</div>
      </Caja>
      {pais === "Colombia" && (
        <div className="panel" style={{ marginTop: 12 }}>
          <h2>Oficinas de Colombia</h2>
          <p className="ayuda">Listado del 20 de marzo de 2024. Hay que verificar si siguen vigentes. {oficinas.length} oficinas coinciden con el filtro.</p>
          <input className="buscador" value={busca} placeholder="Buscar oficina, ciudad o dirección" onChange={(e) => { setBusca(e.target.value); setLimite(40); }} />
          {oficinas.slice(0, limite).map((o) => (
            <button key={`${o.transportadora}-${o.nombre}-${o.direccion}`} className="fila" onClick={() => abrir({ titulo: o.nombre, texto: `${o.transportadora} · ${o.tipo}\n${o.direccion}\n${o.ciudad}, ${o.departamento}\nRecibe: ${o.recibe || "sin dato"}. Retira: ${o.retira || "sin dato"}.\nLunes a viernes: ${o.semana || "sin horario"}. Sábados: ${o.sabado || "sin horario"}.\nFuente: archivo de oficinas del 20 de marzo de 2024.` })}>
              <span>{o.nombre}<br /><small style={{ color: "var(--tenue)" }}>{o.ciudad}</small></span>
              <b>{o.transportadora}</b>
            </button>
          ))}
          {oficinas.length > limite && <button className="boton" style={{ marginTop: 8 }} onClick={() => setLimite(limite + 80)}>Mostrar más oficinas</button>}
          <button className="boton" style={{ marginTop: 8 }} onClick={() => setVista("semaforo")}>Ver semáforo de ciudades</button>
        </div>
      )}
    </div>
  );
}

export function VistaSemaforo() {
  const { pais, tr, elegirPais, setTr, abrir, linea } = useT();
  const [busca, setBusca] = useState("");
  const [color, setColor] = useState<Est | "todos">("todos");
  const [grupo, setGrupo] = useState("todos");
  const [ciudad, setCiudad] = useState("Bogota");
  const tiles = TILES[pais];

  if (pais === "Todos") {
    return (
      <div className="seccion">
        <h2>Semáforo y cobertura</h2>
        <div className="rejilla">
          {PAISES.map((p) => {
            const tl = TILES[p.nombre];
            return (
              <Caja key={p.nombre} estado={p.nombre === "Colombia" ? "verde" : tl ? "amarillo" : "pendiente"} onClick={() => elegirPais(p.nombre)}>
                <div style={{ fontSize: 28 }}>{p.bandera}</div>
                <div style={{ fontWeight: 800 }}>{p.nombre}</div>
                <div className="kpi-valor" style={{ fontSize: 26 }}>{p.nombre === "Colombia" ? `${linea.ciudades.length} ciudades` : tl ? `${REGISTROS[p.nombre]} registros` : "Sin base"}</div>
              </Caja>
            );
          })}
        </div>
      </div>
    );
  }

  if (pais !== "Colombia") {
    if (!tiles) {
      return (
        <div className="seccion">
          <h2>Semáforo y cobertura · {pais}</h2>
          <Pendiente titulo="Cobertura" texto={`Pendiente de datos para ${pais}`} onClick={() => abrir({ titulo: pais, texto: paisPorNombre(pais)?.falta ?? "" })} />
        </div>
      );
    }
    const visibles = filtrarTiles(pais, tr, grupo, busca);
    const elegido = tiles.find((t) => sinTilde(t.nombre) === sinTilde(ciudad)) ?? visibles[0];
    return (
      <div className="seccion">
        {pais === "Chile" && <DireccionChile />}
        <h2>Cobertura de {pais}</h2>
        <p className="ayuda">{REGISTROS[pais]} registros. {pais === "Chile" ? "Los colores son el % entregado del semáforo de Dropi (jul 2026) con los mismos cortes de Colombia. Con todas las transportadoras se muestra la que mejor entrega en cada comuna." : "El semáforo de devolución por ciudad no existe aquí y no se usan las tasas de Colombia."} {pais === "Chile" ? "" : pais === "Costa Rica" ? "Los colores son los días del mapa de tiempos." : "Los colores son la cobertura documentada."}</p>
        <div className="rejilla">
          {(GRUPOS[pais] ?? []).map((g) => {
            const n = tiles.filter((x) => (tr === "Todas" || x.trs.includes(tr)) && grupoTile(pais, x, tr) === g.k).length;
            return <Caja key={g.k} activo={grupo === g.k} onClick={() => setGrupo(grupo === g.k ? "todos" : g.k)}><div style={{ fontWeight: 800, color: g.c }}>{g.n}</div><div className="kpi-valor">{n}</div></Caja>;
          })}
        </div>
        <div className="fila-controles" style={{ margin: "12px 0" }}>
          <input className="buscador" value={busca} placeholder="Buscar ciudad o departamento" onChange={(e) => setBusca(e.target.value)} />
          <button className="chip" onClick={() => { setBusca(""); setGrupo("todos"); setTr("Todas"); }}>Limpiar filtros</button>
        </div>
        <div className="rejilla-2">
          <div className="mosaico">
            {visibles.map((x) => {
              const g = (GRUPOS[pais] ?? []).find((q) => q.k === grupoTile(pais, x, tr));
              const d = pais === "Costa Rica" ? diasTile(x, tr) : null;
              return (
                <button key={x.id} className="baldosa" style={{ background: g?.c ?? "#64748b" }} onClick={() => { setCiudad(x.nombre); abrir({ titulo: x.nombre, texto: x.lineas.map((l) => `${l[0]}: ${l[1]}`).join("\n") + `\nTransportadoras: ${x.trs.join(", ") || "ninguna"}` }); }}>
                  {x.nombre}<b>{pais === "Costa Rica" ? (d == null ? "sin dato" : `${f1(d)} d`) : pais === "Chile" ? (entregaTile(x, tr) == null ? "—" : `${f1(entregaTile(x, tr) ?? 0)} %`) : x.trs[0] ?? "—"}</b>
                </button>
              );
            })}
          </div>
          <div className="panel">
            <h2>{elegido ? elegido.nombre : "Sin coincidencias"}</h2>
            {elegido && elegido.lineas.map((l) => <p key={l[0]}>{l[0]}: {l[1]}</p>)}
            {elegido && pais === "Costa Rica" && elegido.tiempos && (
              <Barras max={10} meta={{ v: 5, txt: "meta 5 días" }} items={TRANSPORTADORAS_CR.map((n, j) => ({ n, v: elegido.tiempos?.[j] ?? null })).filter((q) => q.v).map((q) => ({ nombre: q.n, valor: q.v?.[0] ?? 0, txt: `${f1(q.v?.[0] ?? 0)} días`, color: COLOR_TR[q.n] ?? "#22d3ee", sub: `${q.v?.[1] ?? 0} entregas` }))} />
            )}
          </div>
        </div>
      </div>
    );
  }

  const q = sinTilde(busca.trim());
  const ciudades = linea.ciudades.filter((c) => {
    if (tr === "Swayp" && c.ruteo !== "Swayp") return false;
    if (tr === "Packing to go" && c.ruteo !== "Packing to go") return false;
    const v = COLUMNAS.includes(tr) ? c.dev[tr] ?? null : c.tasa;
    const e = colorDeTasa(v);
    if (color !== "todos" && e !== color) return false;
    if (q && !sinTilde(c.ciudad).includes(q)) return false;
    return true;
  });
  const conteo = { verde: 0, amarillo: 0, rojo: 0, pendiente: 0 };
  for (const c of (tr === "Todas" ? linea.ciudades : ciudades)) {
    const v = COLUMNAS.includes(tr) ? c.dev[tr] ?? null : c.tasa;
    conteo[colorDeTasa(v)] += 1;
  }
  const sel = linea.ciudades.find((c) => sinTilde(c.ciudad) === sinTilde(ciudad)) ?? ciudades[0];

  return (
    <div className="seccion">
      <h2>Semáforo de ciudades · Colombia</h2>
      <p className="ayuda">Verde: menos de 24 %. Amarillo: de 24 % a menos de 29 %. Rojo: 29 % o más. {linea.ciudades.length} ciudades del archivo.</p>
      {tr === "TCC" && <Pendiente titulo="TCC" texto="El archivo no separa la tasa de TCC: va en el grupo Coordinadora / Envía / TCC." onClick={() => setTr("Todas")} />}
      {tr !== "TCC" && <div className="rejilla">
        {(["verde", "amarillo", "rojo", "pendiente"] as Est[]).map((e) => (
          <Caja key={e} estado={e} activo={color === e} onClick={() => setColor(color === e ? "todos" : e)}>
            <div className="kpi-valor">{conteo[e]}</div>
            <div>{NOMBRE_EST[e]}</div>
          </Caja>
        ))}
      </div>}
      <div className="fila-controles" style={{ margin: "12px 0" }}>
        <input className="buscador" value={busca} placeholder="Buscar ciudad, por ejemplo Soacha" onChange={(e) => setBusca(e.target.value)} />
        <button className="chip" onClick={() => setColor("todos")}>Todos los colores</button>
        {COLUMNAS.map((n) => <button key={n} className={`chip ${tr === n ? "activo" : ""}`} onClick={() => setTr(tr === n ? "Todas" : n)}>{n}</button>)}
      </div>
      {tr !== "TCC" && <div className="rejilla-2">
        <div className="mosaico">
          {ciudades.map((c) => {
            const v = COLUMNAS.includes(tr) ? c.dev[tr] ?? null : c.tasa;
            const e = colorDeTasa(v);
            const fondo = e === "verde" ? "#047857" : e === "amarillo" ? "#b45309" : e === "rojo" ? "#be123c" : "#334155";
            return (
              <button key={c.clave} className="baldosa" data-ciudad={c.ciudad} style={{ background: fondo, outline: sel?.clave === c.clave ? "2px solid white" : "none" }} onClick={() => { setCiudad(c.ciudad); abrir({ titulo: c.ciudad, texto: `Devolución ${v == null ? "sin dato" : `${f1(v)} %`}. Ruteo: ${c.ruteo ?? "sin ruteo"}. Acción: ${c.accion ?? "sin acción"}.` }); }}>
                {c.ciudad}<b>{v == null ? "—" : `${f1(v)} %`}</b>
              </button>
            );
          })}
        </div>
        {sel && (
          <div className="panel">
            <h2>{sel.ciudad}</h2>
            <Pastilla estado={colorDeTasa(sel.tasa)}>{sel.tasa == null ? "Sin dato" : `${f1(sel.tasa)} %`}</Pastilla>
            <p>Ruteo vigente: {sel.ruteo}. Acción: {sel.accion}.</p>
            <Barras max={100} meta={{ v: 24, txt: "corte verde 24 %" }} alClic={(n) => setTr(n.replace("★ ", ""))} items={COLUMNAS.map((n) => ({ n, v: sel.dev[n] })).filter((x) => x.v != null).sort((a, b) => (a.v ?? 0) - (b.v ?? 0)).map((x, i) => ({ nombre: `${i === 0 ? "★ " : ""}${x.n}`, valor: x.v ?? 0, txt: `${f1(x.v ?? 0)} %`, color: colorDeTasa(x.v) === "verde" ? "#34d399" : colorDeTasa(x.v) === "amarillo" ? "#fbbf24" : "#fb7185" }))} />
          </div>
        )}
      </div>}
      <p className="nota">{tr === "TCC" ? "Sin tasa propia de TCC en el archivo." : `${ciudades.length} ciudades a la vista.`}</p>
    </div>
  );
}

export function VistaCaja() {
  const { pais, tr, bolsa, elegirPais, abrir } = useT();
  const [sim, setSim] = useState<number | null>(null);
  if (pais === "Todos") {
    return (
      <div className="seccion">
        <h2>Flujo de caja logístico</h2>
        <p className="ayuda">No se suman monedas distintas. Cada país abre su propia caja.</p>
        <div className="rejilla">
          {PAISES.map((p) => {
            const u = UNMERCO.find((x) => x.pais === p.nombre);
            const co = p.nombre === "Colombia";
            const caja = co ? cajaColombia("Todas") : null;
            return (
              <Caja key={p.nombre} estado={co ? "rojo" : u && (u.pedidos ?? 0) >= 10 ? "amarillo" : p.nombre === "Nicaragua" ? undefined : "pendiente"} onClick={() => elegirPais(p.nombre)}>
                <div style={{ fontSize: 26 }}>{p.bandera}</div>
                <div style={{ fontWeight: 800 }}>{p.nombre}</div>
                <div className="kpi-valor" style={{ fontSize: 22 }}>{co && caja ? `Flete perdido ${miles(caja.perdido)} COP` : u && (u.pedidos ?? 0) >= 10 ? `Venta US$ ${miles(u.venta ?? 0)}` : p.nombre === "Nicaragua" ? "Tarifa US$ 4,50" : `Pendiente de datos para ${p.nombre}`}</div>
              </Caja>
            );
          })}
        </div>
      </div>
    );
  }
  const m = bolsa ? medir(bolsa, pais, tr) : null;
  const hist = pais === "Colombia" ? cajaColombia(tr === "Todas" ? "Todas" : tr) : null;
  const um = UNMERCO.find((u) => u.pais === pais);
  const baseDev = m && m.entregados + m.devueltos > 0 ? (100 * m.devueltos) / (m.entregados + m.devueltos) : hist ? (100 * hist.devueltas) / Math.max(1, hist.entregadas + hist.devueltas) : um && (um.pedidos ?? 0) >= 10 ? um.devolucion ?? 24 : null;
  const dev = sim ?? baseDev ?? 24.1;

  return (
    <div className="seccion">
      <h2>Flujo de caja · {pais}{tr !== "Todas" ? ` · ${tr}` : ""}</h2>
      <p className="ayuda">La devolución cuesta el flete de ida una sola vez, sin recargo.</p>
      <div className="rejilla">
        {m && m.hayFlete ? (
          <>
            <Caja estado="amarillo" onClick={() => abrir({ titulo: "Fletes", texto: `Suma de fletes en vivo: ${textoDinero(m.fleteTotal, m.moneda)}.` })}><div style={{ fontWeight: 800, marginTop: 8 }}>Fletes</div><div className="kpi-valor" style={{ fontSize: 24 }}>{textoDinero(m.fleteTotal, m.moneda)}</div></Caja>
            <Caja estado="rojo" onClick={() => abrir({ titulo: "Flete perdido", texto: textoDinero(m.fletePerdido, m.moneda) })}><div style={{ fontWeight: 800, marginTop: 8 }}>Flete perdido</div><div className="kpi-valor" style={{ fontSize: 24 }}>{textoDinero(m.fletePerdido, m.moneda)}</div></Caja>
          </>
        ) : hist ? (
          <>
            <Caja onClick={() => abrir({ titulo: "Fletes estimados", texto: `${hist.guias} guías × flete promedio de ${miles(hist.prom)} COP. No es la suma guía por guía: no hay ese detalle.` })}><div style={{ fontWeight: 800, marginTop: 8 }}>Fletes estimados</div><div className="kpi-valor" style={{ fontSize: 24 }}>{miles(hist.flete)} COP</div></Caja>
            <Caja estado="rojo" onClick={() => abrir({ titulo: "Flete perdido", texto: `${hist.devueltas} devoluciones × ${miles(hist.prom)} COP.` })}><div style={{ fontWeight: 800, marginTop: 8 }}>Flete perdido</div><div className="kpi-valor" style={{ fontSize: 24 }}>{miles(hist.perdido)} COP</div></Caja>
          </>
        ) : um && (um.pedidos ?? 0) >= 10 ? (
          <Caja onClick={() => abrir({ titulo: "Venta Unmerco", texto: `US$ ${miles(um.venta ?? 0)} en ${miles(um.pedidos ?? 0)} pedidos, enero a mayo de 2026. El flete real sigue pendiente.` })}><div style={{ fontWeight: 800, marginTop: 8 }}>Venta Unmerco</div><div className="kpi-valor" style={{ fontSize: 24 }}>US$ {miles(um.venta ?? 0)}</div></Caja>
        ) : pais === "Nicaragua" ? (
          <Caja onClick={() => abrir({ titulo: "Tarifa Boxful", texto: "US$ 4,50 hasta 5 kg. Comisión de contra entrega: 4 %. Fuente: reglas de Drop Nicaragua." })}><div style={{ fontWeight: 800, marginTop: 8 }}>Tarifa Boxful</div><div className="kpi-valor">US$ 4,50</div></Caja>
        ) : (
          <Pendiente titulo="Caja" texto={`Pendiente de datos para ${pais}`} onClick={() => abrir({ titulo: pais, texto: "No hay fletes, venta usable ni recaudo cargados." })} />
        )}
        <Pendiente titulo="Recaudo por cobrar" texto={m && m.recaudoPendiente > 0 ? textoDinero(m.recaudoPendiente, m.moneda) : `Pendiente de datos para ${pais}`} onClick={() => abrir({ titulo: "Recaudo", texto: "Se llena cuando la plataforma reporte pagos." })} />
      </div>
      {baseDev != null && (hist || (um && (um.pedidos ?? 0) >= 10) || (m && m.hayFlete)) && (
        <div className="panel" style={{ marginTop: 12 }}>
          <h2>Simulador de devolución: {f1(dev)} %</h2>
          <input className="rango" type="range" min={3} max={40} step={0.1} value={dev} onChange={(e) => setSim(Number(e.target.value))} />
          {hist && (
            <p>Con {hist.entregadas + hist.devueltas} guías cerradas y flete de {miles(hist.prom)} COP, esta tasa serían {miles(((hist.entregadas + hist.devueltas) * dev) / 100)} devoluciones y {miles((((hist.entregadas + hist.devueltas) * dev) / 100) * hist.prom)} COP de flete.</p>
          )}
          <div className="fila-controles">
            <button className="chip" onClick={() => setSim(null)}>Volver al dato cargado</button>
            <button className="chip" onClick={() => setSim(9.9)}>Ir a la meta, menos del 10 %</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function VistaUnmerco() {
  const { pais, elegirPais, abrir } = useT();
  const lista = pais === "Todos" ? UNMERCO : UNMERCO.filter((u) => u.pais === pais);
  const bodegasPais = pais === "Todos" ? BODEGAS_UNM : BODEGAS_UNM.filter((b) => b.bodega.includes(pais) || (pais === "Guatemala" && b.bodega.startsWith("Guatemala")) || (pais === "Costa Rica" && b.bodega.startsWith("Costa Rica")));
  return (
    <div className="seccion">
      <h2>Unmerco {pais === "Todos" ? "· enero a mayo de 2026" : `· ${pais}`}</h2>
      <p className="ayuda">3.685 pedidos, 2.480 entregados y 914 devueltos en seis países, sin Colombia. Las tasas son sobre el total de pedidos. El 20 % de ese tablero es solo alerta: la meta oficial sigue siendo menos del 10 %.</p>
      {lista.length === 0 && <Pendiente titulo="Unmerco" texto={`Pendiente de datos para ${pais}: el tablero de ventas no incluye este país.`} onClick={() => abrir({ titulo: pais, texto: "Honduras y Nicaragua no están en el tablero de ventas. Colombia tiene bodegas, no ese tablero." })} />}
      <div className="rejilla">
        {lista.map((u) => {
          const e: Est = (u.pedidos ?? 0) < 10 ? "pendiente" : (u.devolucion ?? 0) > 20 ? "rojo" : (u.devolucion ?? 0) >= 10 ? "amarillo" : "verde";
          return (
            <Caja key={u.pais} estado={e} onClick={() => { if (pais === "Todos") elegirPais(u.pais); abrir({ titulo: u.pais, texto: `${ALERTAS_UNM[u.pais] ?? ""}\n${miles(u.pedidos ?? 0)} pedidos · US$ ${miles(u.venta ?? 0)} · entrega ${f1(u.entrega ?? 0)} % · devolución ${f1(u.devolucion ?? 0)} %.` }); }}>
              <div style={{ fontWeight: 800, marginTop: 8 }}>{paisPorNombre(u.pais)?.bandera} {u.pais}</div>
              <Anillo tam={132} grosor={14} centro={`${f1(u.devolucion ?? 0)}%`} sub="devolución" partes={[{ v: u.entrega ?? 0, c: "#34d399", n: "Entregados" }, { v: u.devolucion ?? 0, c: "#fb7185", n: "Devueltos" }, { v: Math.max(0, 100 - (u.entrega ?? 0) - (u.devolucion ?? 0)), c: "#64748b", n: "Otros" }]} />
              <div className="nota">{miles(u.pedidos ?? 0)} pedidos</div>
            </Caja>
          );
        })}
      </div>
      {bodegasPais.length > 0 && (
        <div className="panel" style={{ marginTop: 12 }}>
          <h2>Unidades del plan de junio de 2026</h2>
          <p className="ayuda">No es un recuento de hoy. Unmerco es dropshipping: las reglas de inventario propio no le aplican.</p>
          <Barras max={Math.max(...bodegasPais.map((b) => b.unidades ?? 0)) * 1.05} items={bodegasPais.map((b, i) => ({ nombre: b.bodega, valor: b.unidades ?? 0, txt: miles(b.unidades ?? 0), color: ["#22d3ee", "#818cf8", "#f472b6", "#fbbf24", "#34d399"][i % 5], det: `${b.bodega}: ${miles(b.unidades ?? 0)} unidades en el plan de junio de 2026.` }))} alClic={(n) => abrir({ titulo: n, texto: "Plan de junio de 2026. No es el inventario de hoy." })} />
        </div>
      )}
      {(pais === "Todos" || pais === "Colombia") && (
        <div className="panel" style={{ marginTop: 12 }}>
          <h2>Colombia: {bodegasCo.length} bodegas</h2>
          <p className="ayuda">Hora de corte, impresión y trabajo de cada bodega. Plataforma Mastershop. Transportadora de bodega: Swayp.</p>
          {bodegasCo.map((b) => (
            <button key={b.bodega} className="fila" onClick={() => abrir({ titulo: b.bodega, texto: `${b.corte}\nPoblados: ${b.poblados.map((p) => p.nombre).join(", ")}` })}>
              <span>{b.bodega}</span><b>{b.poblados.length === 1 ? "1 poblado" : `${b.poblados.length} poblados`}</b>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function VistaBono() {
  const { pais, bolsa, elegirPais, abrir, bonoSim, setBono } = useT();
  const [msg, setMsg] = useState("Las barras de abajo arrancan en DATOS DE EJEMPLO del documento de bonos, no en un pago real.");
  const bE = tramoAlto(bonoSim.ent);
  const bD = tramoAlto(bonoSim.desp);
  const bV = tramoDev(bonoSim.dev);
  const bC = tramoCan(bonoSim.can);
  const simulado = Math.min(bE, bD, bV, bC);
  const paises = pais === "Todos" ? PAISES.map((p) => p.nombre) : [pais];

  return (
    <div className="seccion">
      <h2>Bono del equipo · {pais === "Todos" ? "Todos los países" : pais}</h2>
      <p className="ayuda">El bono es el menor de los cuatro tramos. No sustituye las metas oficiales. Cualquier pago lo confirma el dueño.</p>
      <div className="rejilla">
        {paises.map((nombre) => {
          const br = bonoPais(nombre, bolsa);
          const e: Est = br.bono == null ? "pendiente" : br.bono === 0 ? "rojo" : estTramo(br.bono);
          return (
            <Caja key={nombre} estado={e} onClick={() => { if (pais === "Todos") elegirPais(nombre); abrir({ titulo: `Bono de ${nombre}`, texto: br.texto }); }}>
              <div style={{ fontWeight: 800, marginTop: 8 }}>{paisPorNombre(nombre)?.bandera} {nombre}</div>
              <div className={br.bono == null ? "kpi-valor chico" : "kpi-valor"}>{br.bono == null ? `Pendiente de datos para ${nombre}` : `${br.bono} %`}</div>
              <div className="nota">{br.conocidos} de 4 indicadores medidos</div>
            </Caja>
          );
        })}
      </div>
      {pais !== "Todos" && (
        <div className="rejilla" style={{ marginTop: 12 }}>
          {bonoPais(pais, bolsa).items.map((item) => (
            <Caja key={item.nombre} estado={item.tramo == null ? "pendiente" : estTramo(item.tramo)} onClick={() => abrir({ titulo: item.nombre, texto: item.valor == null ? `Pendiente de datos para ${pais}` : `${f1(item.valor)} %. Tramo ${item.tramo} %. ${item.fuente}` })}>
              <div style={{ fontWeight: 800, marginTop: 8 }}>{item.nombre}</div>
              <div className="kpi-valor" style={{ fontSize: 28 }}>{item.valor == null ? "Sin dato" : `${f1(item.valor)} %`}</div>
              <div className="nota">{item.meta}</div>
            </Caja>
          ))}
        </div>
      )}
      <div className="panel ejemplo-caja" style={{ marginTop: 14 }}>
        <h2>Simulador · DATOS DE EJEMPLO</h2>
        <div className="rejilla">
          {([
            ["Entrega", "ent", bonoSim.ent, 50, 100, bE],
            ["Despacho", "desp", bonoSim.desp, 50, 100, bD],
            ["Devolución", "dev", bonoSim.dev, 0, 40, bV],
            ["Cancelación", "can", bonoSim.can, 0, 20, bC],
          ] as const).map(([nombre, clave, valor, min, max, tramo]) => (
            <div key={nombre}>
              <b>{nombre} {f1(valor)} %</b> <Pastilla estado={estTramo(tramo)}>{tramo} %</Pastilla>
              <input className="rango" type="range" min={min} max={max} step={0.5} value={valor} onChange={(e) => setBono({ [clave]: Number(e.target.value) })} />
            </div>
          ))}
        </div>
        <div className="kpi-valor" style={{ color: simulado === 0 ? "#fb7185" : "#34d399" }}>{simulado} %</div>
        <p>{nomTramo(simulado)}. Es el menor de los cuatro tramos, adicional sobre el salario del mes. Esto es una simulación.</p>
        <div className="fila-controles">
          <button className="chip" onClick={() => {
            const n = pais === "Todos" ? "Colombia" : pais;
            const br = bonoPais(n, bolsa);
            const faltan: string[] = [];
            const parcial: Partial<typeof bonoSim> = {};
            for (const item of br.items) {
              if (item.valor == null) faltan.push(item.nombre.toLowerCase());
              else if (item.nombre === "Entrega") parcial.ent = item.valor;
              else if (item.nombre === "Despacho") parcial.desp = item.valor;
              else if (item.nombre === "Devolución") parcial.dev = item.valor;
              else parcial.can = item.valor;
            }
            setBono(parcial);
            setMsg(faltan.length === 4 ? `Pendiente de datos para ${n}.` : `Datos de ${n} cargados.${faltan.length ? ` Siguen en ejemplo: ${faltan.join(", ")}.` : ""}`);
          }}>Cargar datos de {pais === "Todos" ? "Colombia" : pais}</button>
          <button className="chip" onClick={() => { setBono({ ent: 96, desp: 95, dev: 8, can: 4 }); setMsg("Barras devueltas al ejemplo del documento de bonos."); }}>Volver al ejemplo</button>
        </div>
        {msg && <p className="nota">{msg}</p>}
      </div>
      <div className="rejilla" style={{ marginTop: 12 }}>
        {([
          ["Lejos de la meta", "rojo", 85, 85, 18, 12],
          ["Por debajo de la meta", "amarillo", 92, 92, 12, 8],
          ["Cumple la meta", "verde", 96, 96, 7, 4],
          ["Por encima de la meta", "verde", 98, 98, 3, 1],
        ] as const).map((r) => (
          <Caja key={r[0]} estado={r[1]} onClick={() => { setBono({ ent: r[2], desp: r[3], dev: r[4], can: r[5] }); setMsg(`Escenario «${r[0]}» cargado en el simulador.`); }}>
            <div style={{ fontWeight: 800, marginTop: 8 }}>{r[0]}</div>
            <div className="nota">Clic para simular este escenario.</div>
          </Caja>
        ))}
      </div>
    </div>
  );
}

export function VistaConexiones() {
  const { linea, abrir } = useT();
  const tablas: [string, string, string][] = [
    ["metas", "33 en el material", "Las metas oficiales de los indicadores."],
    ["semaforo_ciudades", "1.120", "Ciudades de Colombia con tasa de devolución."],
    ["resumen_transportadoras", "405", "Agregados de las 875 guías de Effi."],
    ["despacho_diario", "5", "Pedidos y guías del 1 al 5 de marzo de 2026."],
    ["unmerco_paises", "6", "Pedidos, venta, entrega y devolución."],
    ["unmerco_bodegas", "9", "Unidades del plan de junio de 2026."],
    ["paises", "10", "País, moneda, plataforma y estado."],
    ["pedidos", String(linea.conteos.pedidos), "Se llena con los avisos de las plataformas."],
    ["guias", String(linea.conteos.guias), "Guías creadas."],
    ["novedades", String(linea.conteos.novedades), "Novedades de las transportadoras."],
    ["entregas_devoluciones", String(linea.conteos.entregas), "Cierres de entrega o devolución."],
    ["recaudo", String(linea.conteos.recaudos), "Dinero contra entrega."],
  ];
  return (
    <div className="seccion">
      <h2>Conexiones</h2>
      <Caja estado={linea.estado === "en_vivo" ? "verde" : "amarillo"} onClick={() => abrir({ titulo: "Base vale-logistica", texto: `${linea.nota}\n${linea.canal}` })}>
        <div style={{ fontWeight: 800, marginTop: 8 }}>{linea.estado === "en_vivo" ? "En vivo" : linea.estado === "conectando" ? "Conectando" : "Sin conexión"}</div>
        <p>{linea.nota}</p>
        <p className="nota">{linea.canal}</p>
      </Caja>
      <div className="rejilla" style={{ marginTop: 12 }}>
        {tablas.map(([n, c, d]) => (
          <Caja key={n} onClick={() => abrir({ titulo: n, texto: `${c}. ${d}` })}>
            <div style={{ fontWeight: 800 }}>{n}</div>
            <div className="kpi-valor" style={{ fontSize: 22 }}>{c}</div>
          </Caja>
        ))}
      </div>
      <h2 style={{ marginTop: 16 }}>Plataformas esperando la llave</h2>
      <div className="rejilla">
        {[
          ["Effi", "Colombia, Guatemala, Costa Rica, Ecuador y República Dominicana", "Llave de solo lectura. Pedirla al soporte de Effi."],
          ["Mastershop", "Colombia y Perú", "Llave en configuraciones, integraciones."],
          ["Dropi", "Chile", "Llave en configuración. La billetera llega en hoja de cálculo."],
          ["DroPanas", "Venezuela", "Llave de solo lectura por los canales de DroPanas."],
          ["Drop", "Guatemala, Honduras y Nicaragua", "Llave del representante de Boxful."],
        ].map(([n, p, q]) => (
          <Caja key={n} estado="pendiente" onClick={() => abrir({ titulo: n, texto: `${p}. ${q} Cuando llegue la llave, los avisos entran a la base y este tablero se recalcula solo.` })}>
            <div style={{ fontWeight: 800, marginTop: 8 }}>{n}</div>
            <div className="nota">{p}</div>
          </Caja>
        ))}
      </div>
    </div>
  );
}

