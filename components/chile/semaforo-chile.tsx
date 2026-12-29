"use client";

import { useMemo, useState } from "react";
import { colorEntregaCL, COMUNAS_CL, entregaCL, FUENTE_SEMAFORO_CL, lineaCL, pct, tiempoBlueCL, TRANSPORTADORAS_CL, type ColorCL, type ComunaCL } from "@/lib/chile";
import { sinTilde } from "@/lib/formato";

const GRUPOS: { k: ColorCL; n: string; c: string }[] = [
  { k: "verde", n: "76 % entregado o más", c: "#34d399" },
  { k: "amarillo", n: "De 71 % a 76 % entregado", c: "#fbbf24" },
  { k: "rojo", n: "71 % entregado o menos", c: "#fb7185" },
  { k: "pendiente", n: "Llega, sin dato de entregas", c: "#94a3b8" },
  { k: "sin", n: "Sin cobertura", c: "#475569" },
];
const REGIONES = [...new Set(COMUNAS_CL.map((c) => c.region))];
const campo = { padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(34,211,238,.45)", background: "#06122a", color: "inherit", font: "inherit", fontSize: 16, maxWidth: "100%" } as const;

/** % entregado por comuna, con filtro de región, transportadora y nombre. */
export function SemaforoChile() {
  const [region, setRegion] = useState("Todas");
  const [tr, setTr] = useState("Todas");
  const [busca, setBusca] = useState("");
  const [sel, setSel] = useState<ComunaCL | null>(null);
  const grupo = (c: ComunaCL): ColorCL => {
    const llega = TRANSPORTADORAS_CL.some((t, i) => c.cobertura[i] !== "N" && (tr === "Todas" || tr === t));
    return llega ? colorEntregaCL(entregaCL(c, tr)) : "sin";
  };
  const lista = useMemo(() => COMUNAS_CL.filter((c) => (region === "Todas" || c.region === region) && sinTilde(c.comuna).includes(sinTilde(busca.trim()))), [region, busca]);

  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>Semáforo de comunas</h2>
      <p className="nota">{FUENTE_SEMAFORO_CL}, con los mismos cortes de Colombia. Con todas las transportadoras se muestra la que mejor entrega en cada comuna.</p>
      <div className="fila-controles">
        <select aria-label="Región" style={campo} value={region} onChange={(e) => { setRegion(e.target.value); setSel(null); }}>
          <option value="Todas">Todas las regiones</option>
          {REGIONES.map((r) => <option key={r}>{r}</option>)}
        </select>
        <input aria-label="Buscar comuna" placeholder="Buscar comuna" style={campo} value={busca} onChange={(e) => { setBusca(e.target.value); setSel(null); }} />
      </div>
      <div className="fila-controles">
        {["Todas", ...TRANSPORTADORAS_CL].map((t) => <button key={t} className={`chip ${t === tr ? "activo" : ""}`} aria-pressed={t === tr} onClick={() => setTr(t)}>{t}</button>)}
      </div>
      <p className="nota" style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px" }}>
        {GRUPOS.map((g) => <span key={g.k}><b style={{ color: g.c }}>●</b> {g.n}: {lista.filter((c) => grupo(c) === g.k).length}</span>)}
      </p>
      {sel && (
        <div className="caja" style={{ cursor: "default", margin: "10px 0" }} aria-live="polite">
          <div style={{ fontWeight: 800, fontSize: 17 }}>{sel.comuna} · {sel.region}</div>
          {TRANSPORTADORAS_CL.map((t, i) => <div key={t}><b>{t}:</b> {lineaCL(sel, i)}</div>)}
          {sel.cobertura[0] !== "N" && <div className="nota">{tiempoBlueCL(sel.region)}.</div>}
        </div>
      )}
      <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", maxHeight: 460, overflowY: "auto", padding: 4 }}>
        {lista.map((c) => {
          const v = entregaCL(c, tr), g = grupo(c);
          return <button key={`${c.region}-${c.comuna}`} className="baldosa" style={{ background: GRUPOS.find((x) => x.k === g)?.c, outline: sel === c ? "2px solid white" : "none" }} onClick={() => setSel(c)}>{c.comuna}<b>{g === "sin" ? "no llega" : v === null ? "sin dato" : pct(v)}</b></button>;
        })}
      </div>
      {!lista.length && <p>No hay una comuna con ese nombre en la lista de Dropi.</p>}
    </div>
  );
}
