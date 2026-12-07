"use client";

import { useState } from "react";
import { COL, NOMBRE_EST, type Est } from "@/lib/paises";

export function Pastilla({ estado, children }: { estado: Est | "ejemplo"; children: React.ReactNode }) {
  return <span className={`pastilla ${estado}`}>{children}</span>;
}

export function Progreso({ valor, color }: { valor: number; color: string }) {
  return (
    <div className="progreso" aria-hidden>
      <span style={{ width: `${Math.round(Math.max(0, Math.min(1, valor)) * 100)}%`, background: color, color }} />
    </div>
  );
}

export function Anillo({
  partes,
  tam = 168,
  grosor = 16,
  centro,
  sub,
  alElegir,
}: {
  partes: { v: number; c: string; n: string }[];
  tam?: number;
  grosor?: number;
  centro: string;
  sub?: string;
  alElegir?: (nombre: string) => void;
}) {
  const [sel, setSel] = useState(-1);
  const r = (tam - grosor) / 2;
  const circ = 2 * Math.PI * r;
  const total = partes.reduce((a, p) => a + Math.max(0, p.v), 0) || 1;
  let acum = 0;
  const activo = sel >= 0 ? partes[sel] : null;
  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${tam} ${tam}`} style={{ maxWidth: tam, display: "block", margin: "0 auto", filter: "drop-shadow(0 0 8px rgba(34,211,238,.25))" }}>
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={grosor} />
        {partes.map((p, i) => {
          const largo = (Math.max(0, p.v) / total) * circ;
          const nodo = (
            <circle
              key={p.n}
              cx={tam / 2}
              cy={tam / 2}
              r={r}
              fill="none"
              stroke={p.c}
              strokeWidth={sel === i ? grosor + 5 : grosor}
              strokeDasharray={`${largo} ${circ - largo}`}
              strokeDashoffset={-acum}
              transform={`rotate(-90 ${tam / 2} ${tam / 2})`}
              opacity={sel >= 0 && sel !== i ? 0.35 : 1}
              style={{ cursor: "pointer", transition: "stroke-dashoffset .7s ease, opacity .2s" }}
              onClick={() => {
                setSel(sel === i ? -1 : i);
                alElegir?.(p.n);
              }}
            >
              <title>{`${p.n}: ${p.v}`}</title>
            </circle>
          );
          acum += largo;
          return nodo;
        })}
        <text x="50%" y={sub || activo ? "46%" : "54%"} textAnchor="middle" fontSize={tam / 7} fontWeight={800} fill="white">
          {activo ? `${Math.round(activo.v * 10) / 10}` : centro}
        </text>
        {(sub || activo) && (
          <text x="50%" y="62%" textAnchor="middle" fontSize={tam / 14} fill="#9eb4ce">
            {activo ? activo.n : sub}
          </text>
        )}
      </svg>
      <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", fontSize: 12, marginTop: 6 }}>
        {partes.map((p, i) => (
          <span key={p.n} className="chip" role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); setSel(sel === i ? -1 : i); alElegir?.(p.n); }} style={{ padding: "4px 8px", fontWeight: sel === i ? 800 : 600 }}>
            <b style={{ color: p.c }}>●</b> {p.n}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Barras({
  items,
  max,
  meta,
  sel,
  alClic,
}: {
  items: { nombre: string; valor: number; txt: string; color: string; sub?: string; det?: string }[];
  max: number;
  meta?: { v: number; txt: string };
  sel?: string;
  alClic?: (nombre: string) => void;
}) {
  const [abierta, setAbierta] = useState("");
  return (
    <div>
      {items.map((b) => (
        <div key={b.nombre} className="barra" style={{ opacity: sel && sel !== b.nombre ? 0.45 : 1 }} onClick={() => { setAbierta(abierta === b.nombre ? "" : b.nombre); alClic?.(b.nombre); }}>
          <div className="top">
            <span>{b.nombre}{b.sub ? <span style={{ color: "var(--tenue)" }}> · {b.sub}</span> : null}</span>
            <b>{b.txt}</b>
          </div>
          <div className="riel">
            <span style={{ width: `${Math.max(2, Math.min(100, (b.valor / Math.max(max, 0.01)) * 100))}%`, background: b.color, color: b.color }} />
            {meta && max > 0 && <i className="meta-marca" style={{ left: `${Math.min(100, (meta.v / max) * 100)}%` }} />}
          </div>
          {abierta === b.nombre && <div className="det-inline">{b.det ?? `${b.nombre}: ${b.txt}${meta ? `. ${meta.txt}` : ""}`}</div>}
        </div>
      ))}
      {meta && <div className="nota">La línea blanca marca {meta.txt}.</div>}
    </div>
  );
}

export function Caja({
  estado,
  activo,
  onClick,
  children,
  ejemplo,
}: {
  estado?: Est;
  activo?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  ejemplo?: boolean;
}) {
  return (
    <button className={`caja ${estado ?? ""} ${activo ? "activo" : ""} ${ejemplo ? "ejemplo-caja" : ""}`} onClick={onClick}>
      {estado && <Pastilla estado={estado}>{NOMBRE_EST[estado].toUpperCase()}</Pastilla>}
      {ejemplo && <span style={{ marginLeft: 6 }}><Pastilla estado="ejemplo">DATOS DE EJEMPLO</Pastilla></span>}
      {children}
    </button>
  );
}

export function Pendiente({ titulo, texto, onClick }: { titulo: string; texto: string; onClick?: () => void }) {
  return (
    <Caja estado="pendiente" onClick={onClick}>
      <div style={{ fontWeight: 800, marginTop: 8 }}>{titulo}</div>
      <div className="kpi-valor chico">{texto}</div>
    </Caja>
  );
}

export function colorHex(estado: Est): string {
  return COL[estado];
}
