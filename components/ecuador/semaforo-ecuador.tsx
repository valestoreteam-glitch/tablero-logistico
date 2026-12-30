"use client";

import { useMemo, useState } from "react";
import { SEMAFORO_EC_DROPI, TR_EC_DROPI, type CiudadSem } from "@/lib/ecuador-dropi";
import { limpio } from "@/lib/leer-direccion";

const GRUPOS = [{ k: 3, n: "Entrega bien", t: "verde", c: "#34d399" }, { k: 2, n: "Con cuidado", t: "amarillo", c: "#fbbf24" }, { k: 1, n: "Entrega mal", t: "rojo", c: "#fb7185" }, { k: 0, n: "Llega, sin dato", t: "sin dato", c: "#94a3b8" }];
const grupo = (v: number) => GRUPOS.find((g) => g.k === v) ?? GRUPOS[3];
const PROVINCIAS = [...new Set(SEMAFORO_EC_DROPI.map((c) => c.prov))];
const campo = { padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(34,211,238,.45)", background: "#06122a", color: "inherit", font: "inherit", fontSize: 16, maxWidth: "100%" } as const;

/** Semáforo de entregas de Dropi por ciudad. Con "Todas" se ve la mejor transportadora de cada ciudad. */
export function SemaforoEcuador() {
  const [prov, setProv] = useState("Todas");
  const [tr, setTr] = useState("Todas");
  const [busca, setBusca] = useState("");
  const [sel, setSel] = useState<CiudadSem | null>(null);
  const k = TR_EC_DROPI.indexOf(tr);
  /** Color de la ciudad; null si no llega. */
  const color = (c: CiudadSem) => {
    const v = (k < 0 ? c.sem : [c.sem[k]]).filter((x): x is number => x !== null).map((x) => (x > 3 ? 0 : x));
    return v.length ? Math.max(...v) : null;
  };
  const lista = useMemo(() => SEMAFORO_EC_DROPI.filter((c) => (prov === "Todas" || c.prov === prov) && limpio(c.nombre).includes(limpio(busca))), [prov, busca]);
  const vistas = lista.map((c) => ({ c, v: color(c) })).filter((x): x is { c: CiudadSem; v: number } => x.v !== null).sort((a, b) => (b.v || -1) - (a.v || -1));

  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>Semáforo de entregas por ciudad</h2>
      <p className="nota">Semáforo de Dropi Ecuador de noviembre de 2026. Dropi publica el color, no el porcentaje. Con todas las transportadoras se muestra la que mejor entrega en cada ciudad.</p>
      <div className="fila-controles">
        <select aria-label="Provincia" style={campo} value={prov} onChange={(e) => { setProv(e.target.value); setSel(null); }}><option value="Todas">Todas las provincias</option>{PROVINCIAS.map((p) => <option key={p}>{p}</option>)}</select>
        <input aria-label="Buscar ciudad en el semáforo" placeholder="Buscar ciudad" style={campo} value={busca} onChange={(e) => { setBusca(e.target.value); setSel(null); }} />
      </div>
      <div className="fila-controles">{["Todas", ...TR_EC_DROPI].map((t) => <button key={t} className={`chip ${t === tr ? "activo" : ""}`} aria-pressed={t === tr} onClick={() => setTr(t)}>{t}</button>)}</div>
      <p className="nota" style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px" }}>{GRUPOS.map((g) => <span key={g.k}><b style={{ color: g.c }}>●</b> {g.n}: {vistas.filter((x) => x.v === g.k).length}</span>)}</p>
      {sel && (
        <div className="caja" style={{ cursor: "default", margin: "10px 0" }} aria-live="polite">
          <div style={{ fontWeight: 800, fontSize: 17 }}>{sel.nombre} · {sel.prov}</div>
          {TR_EC_DROPI.map((t, i) => { const v = sel.sem[i]; return <div key={t}><b>{t}:</b> {v === null ? "no llega" : <span style={{ color: grupo(v).c, fontWeight: 700 }}>{grupo(v).t}</span>}</div>; })}
        </div>
      )}
      <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", maxHeight: 460, overflowY: "auto", padding: 4 }}>
        {vistas.slice(0, 400).map(({ c, v }) => <button key={`${c.prov}-${c.nombre}`} className="baldosa" style={{ background: grupo(v).c, outline: sel === c ? "2px solid white" : "none" }} onClick={() => setSel(c)}>{c.nombre}<b>{grupo(v).t}</b></button>)}
      </div>
      {vistas.length > 400 && <p className="nota">Se muestran las primeras 400. Use el buscador para ver las demás.</p>}
      {!vistas.length && <p>No hay una ciudad con ese nombre a la que llegue.</p>}
    </div>
  );
}
