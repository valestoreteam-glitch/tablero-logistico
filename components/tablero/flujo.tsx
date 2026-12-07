"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "@/components/tablero/contexto";
import { MapaPaises } from "@/components/tablero/mapa";
import { f1, fechaCorta, miles, sinTilde, textoDinero } from "@/lib/formato";
import { armarFlujo, eventosDe, grosor, ordenEtapas, type EtapaId, type Pieza } from "@/lib/flujo";
import { nombreTransportadora } from "@/lib/medir";
import { COL, NOMBRE_EST } from "@/lib/paises";

type Orden = "dias" | "valor" | "ciudad" | "numero";

export function FlujoProceso() {
  const { pais, tr, bolsa, elegirPais, setTr, abrir } = useT();
  const etapas = useMemo(() => armarFlujo(bolsa, pais, tr), [bolsa, pais, tr]);
  const [abierta, setAbierta] = useState<EtapaId | null>(null);
  const [pieza, setPieza] = useState<Pieza | null>(null);
  const [busca, setBusca] = useState("");
  const [orden, setOrden] = useState<Orden>("dias");
  const [pulso, setPulso] = useState<string[]>([]);
  const previo = useRef<Record<string, number>>({});
  const maxPaso = Math.max(1, ...etapas.map((e) => e.pasaron ?? e.ahora ?? 0));
  const etapa = etapas.find((e) => e.id === abierta) ?? null;

  useEffect(() => {
    const actual: Record<string, number> = {};
    const cambiaron: string[] = [];
    for (const e of etapas) {
      const n = e.ahora ?? -1;
      actual[e.id] = n;
      if (previo.current[e.id] !== undefined && previo.current[e.id] !== n) cambiaron.push(e.id);
    }
    previo.current = actual;
    if (!cambiaron.length) return;
    setPulso(cambiaron);
    const reloj = window.setTimeout(() => setPulso([]), 1400);
    return () => window.clearTimeout(reloj);
  }, [etapas]);

  const piezas = useMemo(() => {
    if (!etapa) return [];
    const q = sinTilde(busca.trim());
    const lista = etapa.piezas.filter((p) => !q || sinTilde(`${p.numero} ${p.ciudad ?? ""} ${p.transportadora ?? ""}`).includes(q));
    return [...lista].sort((a, b) => {
      if (orden === "valor") return (b.valor ?? -1) - (a.valor ?? -1);
      if (orden === "ciudad") return (a.ciudad ?? "").localeCompare(b.ciudad ?? "", "es");
      if (orden === "numero") return a.numero.localeCompare(b.numero, "es");
      return (b.dias ?? -1) - (a.dias ?? -1);
    });
  }, [etapa, busca, orden]);

  const ranking = useMemo(() => {
    if (!bolsa) return [];
    const mapa = new Map<string, { nombre: string; guias: number; entregadas: number; devueltas: number }>();
    for (const g of bolsa.guias) {
      if (pais !== "Todos" && g.pais !== pais) continue;
      const nombre = nombreTransportadora(g.transportadora, g.pais);
      if (tr !== "Todas" && nombre !== tr) continue;
      const item = mapa.get(nombre) ?? { nombre, guias: 0, entregadas: 0, devueltas: 0 };
      item.guias += 1;
      if (g.estado === "entregada") item.entregadas += 1;
      if (g.estado === "devuelta") item.devueltas += 1;
      mapa.set(nombre, item);
    }
    return [...mapa.values()].sort((a, b) => b.guias - a.guias).slice(0, 8);
  }, [bolsa, pais, tr]);

  const tendencia = useMemo(() => diasRecientes(bolsa, pais), [bolsa, pais]);

  return (
    <div className="seccion sala">
      <div className="panel sala-flujo">
        <h2>Proceso en vivo</h2>
        <p className="ayuda">Cada caja es una etapa. El grosor del enlace es el volumen que pasó. Si entra un cambio, el punto naranja recorre la etapa que se movió.</p>
        <div className="tuberia">
          {etapas.map((e, i) => (
            <div key={e.id} className="nodo-wrap">
              <button
                className={`nodo ${e.semaforo} ${pulso.includes(e.id) ? "pulso" : ""} ${abierta === e.id ? "activo" : ""}`}
                onClick={() => {
                  setAbierta(abierta === e.id ? null : e.id);
                  setPieza(null);
                  setBusca("");
                  abrir({ titulo: e.nombre, texto: `${e.nota}\nMeta: ${e.meta}\n${e.diasNota}` });
                }}
              >
                <AnilloCuenta valor={e.ahora} color={COL[e.semaforo]} />
                <b>{e.nombre}</b>
                <small>{e.ahora == null ? "Pendiente de datos" : `${miles(e.ahora)} ahora`}</small>
                <small>{e.pasaron == null ? "" : `${miles(e.pasaron)} pasaron`}</small>
                <small>{e.dinero == null ? "Dinero: pendiente" : textoDinero(e.dinero, e.moneda)}</small>
                <small>{e.dias == null ? e.diasNota : `${f1(e.dias)} días`}</small>
                <span className={`pastilla ${e.semaforo}`}>{NOMBRE_EST[e.semaforo]}</span>
              </button>
              {i < etapas.length - 1 && (
                <svg className={`conector ${pulso.includes(ordenEtapas()[i + 1]) ? "mueve" : ""}`} viewBox="0 0 64 28" aria-hidden>
                  <line x1="2" y1="14" x2="62" y2="14" stroke="#38bdf8" strokeWidth={grosor(etapas[i + 1].pasaron ?? etapas[i].pasaron, maxPaso)} strokeLinecap="round" className="flujo-linea" />
                  {pulso.includes(ordenEtapas()[i + 1]) && (
                    <circle r="5" cy="14" fill="#fb923c">
                      <animate attributeName="cx" from="2" to="62" dur="1.1s" fill="freeze" />
                    </circle>
                  )}
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>

      {etapa && (
        <div className="panel">
          <h2>{etapa.nombre}</h2>
          <p className="ayuda">{etapa.nota} {etapa.diasNota} Meta: {etapa.meta}</p>
          {etapa.piezas.length === 0 ? (
            <p>Pendiente de datos en el listado de esta etapa.</p>
          ) : (
            <>
              <div className="fila-controles">
                <input className="buscador" value={busca} placeholder="Buscar número, ciudad o transportadora" onChange={(e) => setBusca(e.target.value)} />
                <select className="buscador" value={orden} onChange={(e) => setOrden(e.target.value as Orden)} aria-label="Orden del listado">
                  <option value="dias">Ordenar por días</option>
                  <option value="valor">Ordenar por valor</option>
                  <option value="ciudad">Ordenar por ciudad</option>
                  <option value="numero">Ordenar por número</option>
                </select>
              </div>
              <div className="tabla-wrap">
                <table className="tabla">
                  <thead>
                    <tr><th>Número</th><th>Ciudad</th><th>Transportadora</th><th>Días</th><th>Valor</th></tr>
                  </thead>
                  <tbody>
                    {piezas.slice(0, 80).map((p) => (
                      <tr key={p.clave} onClick={() => setPieza(p)}>
                        <td>{p.numero}</td>
                        <td>{p.ciudad ?? "sin ciudad"}</td>
                        <td>{p.transportadora ?? "sin guía"}</td>
                        <td>{p.dias == null ? "pendiente" : f1(p.dias)}</td>
                        <td>{p.valor == null ? "pendiente" : textoDinero(p.valor, p.moneda)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {piezas.length > 80 && <p className="nota">Se muestran 80 de {piezas.length}. Ajuste la búsqueda para ver otras.</p>}
            </>
          )}
          {pieza && bolsa && (
            <div className="linea-tiempo">
              <h3>{pieza.numero}</h3>
              <p className="nota">{pieza.nota}</p>
              <ol>
                {eventosDe(bolsa, pieza).map((ev, i) => (
                  <li key={`${ev.titulo}-${i}`}><b>{ev.cuando ? fechaCorta(ev.cuando) : "sin fecha"} · {ev.titulo}.</b> {ev.texto}</li>
                ))}
              </ol>
              {eventosDe(bolsa, pieza).length === 0 && <p>Pendiente de datos de la línea de tiempo.</p>}
            </div>
          )}
        </div>
      )}

      <div className="sala-baja">
        <div className="panel">
          <h2>Tendencia diaria</h2>
          {tendencia.length < 2 ? <p>Pendiente de datos de tendencia para este filtro.</p> : <BarrasVerticales dias={tendencia} />}
        </div>
        <div className="panel">
          <h2>Dónde operamos</h2>
          <MapaPaises bolsa={bolsa} pais={pais} alElegir={(n) => elegirPais(n)} />
        </div>
        <div className="panel">
          <h2>Ranking de transportadoras</h2>
          {ranking.length === 0 ? <p>Pendiente de datos de transportadoras para este filtro.</p> : ranking.map((r) => {
            const cerradas = r.entregadas + r.devueltas;
            const entrega = cerradas ? (100 * r.entregadas) / cerradas : null;
            return (
              <button key={r.nombre} className="fila" onClick={() => { if (pais === "Todos") elegirPais("Colombia"); setTr(r.nombre); }}>
                <span>{r.nombre}<br /><small>{r.guias} guías</small></span>
                <b>{entrega == null ? "pendiente" : `${f1(entrega)} %`}</b>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AnilloCuenta({ valor, color }: { valor: number | null; color: string }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const lleno = valor == null ? 0.08 : Math.max(0.08, Math.min(1, valor / 200));
  return (
    <svg className="anillo-cuenta" viewBox="0 0 72 72" aria-hidden>
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(56,189,248,.25)" strokeWidth="6" />
      <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="6" strokeDasharray={`${lleno * circ} ${circ}`} strokeLinecap="round" transform="rotate(-90 36 36)" className="arco-mando" />
      <text x="36" y="40" textAnchor="middle" fill="#fb923c" fontSize={valor != null && valor > 999 ? 11 : 14} fontWeight="800">{valor == null ? "—" : miles(valor)}</text>
    </svg>
  );
}

function BarrasVerticales({ dias }: { dias: { fecha: string; pedidos: number; guias: number }[] }) {
  const max = Math.max(1, ...dias.map((d) => Math.max(d.pedidos, d.guias)));
  const puntos = dias.map((d, i) => {
    const x = 16 + (i * 280) / Math.max(1, dias.length - 1);
    const y = 110 - (d.guias / max) * 80;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg className="barras-v" viewBox="0 0 320 140" role="img" aria-label="Pedidos y guías por día">
      {dias.map((d, i) => {
        const x = 12 + i * (296 / dias.length);
        const w = Math.max(6, 240 / dias.length);
        return (
          <g key={d.fecha}>
            <rect x={x} y={110 - (d.pedidos / max) * 80} width={w * 0.45} height={(d.pedidos / max) * 80} fill="#38bdf8" rx="2" />
            <rect x={x + w * 0.5} y={110 - (d.guias / max) * 80} width={w * 0.45} height={(d.guias / max) * 80} fill="#fb923c" rx="2" />
          </g>
        );
      })}
      <polyline points={puntos} fill="none" stroke="#e0f2fe" strokeWidth="2" />
    </svg>
  );
}

function diasRecientes(bolsa: ReturnType<typeof useT>["bolsa"], pais: string) {
  if (!bolsa) return [];
  const mapa = new Map<string, { fecha: string; pedidos: number; guias: number }>();
  for (const p of bolsa.pedidos) {
    if ((pais !== "Todos" && p.pais !== pais) || !p.fecha_pedido) continue;
    const item = mapa.get(p.fecha_pedido) ?? { fecha: p.fecha_pedido, pedidos: 0, guias: 0 };
    item.pedidos += 1;
    mapa.set(p.fecha_pedido, item);
  }
  for (const g of bolsa.guias) {
    if ((pais !== "Todos" && g.pais !== pais) || !g.fecha_creacion) continue;
    const item = mapa.get(g.fecha_creacion) ?? { fecha: g.fecha_creacion, pedidos: 0, guias: 0 };
    item.guias += 1;
    mapa.set(g.fecha_creacion, item);
  }
  return [...mapa.values()].sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-10);
}
