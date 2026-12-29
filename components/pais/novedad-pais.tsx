"use client";

import { useMemo, useState } from "react";
import { detectar, leerNovedad } from "@/lib/leer-novedad";
import type { Diccionario, Novedad } from "@/lib/novedad-tipos";

const VERDE = "#34d399", AMARILLO = "#fbbf24", CIELO = "#38bdf8";
const QUIEN = { tienda: "La resuelve la tienda", transportadora: "La resuelve la transportadora", plataforma: "Por la plataforma" } as const;

/** Pegar lo que escribió la transportadora y saber qué significa, y el diccionario completo debajo. */
export function NovedadPais({ id, ejemplo, transportadoras, diccionarios, comunes, palabras = [] }: { id: string; ejemplo: string; transportadoras: string[]; diccionarios: Diccionario[]; comunes: Novedad[]; /** Cambios de palabras en la respuesta para copiar: ["barrio", "colonia"]. */ palabras?: [string, string][] }) {
  const [texto, setTexto] = useState("");
  const [manual, setManual] = useState<string | null>(null);
  const [cual, setCual] = useState(0);
  const [copiado, setCopiado] = useState("");
  const tr = detectar(texto, transportadoras) ?? manual ?? (transportadoras.length === 1 ? transportadoras[0] : null);
  const dic = diccionarios.find((d) => d.transportadora === tr) ?? null;
  const l = useMemo(() => (texto.trim().length > 3 ? leerNovedad(texto, dic, comunes) : null), [texto, dic, comunes]);
  const h = l?.hallazgos[cual] ?? l?.hallazgos[0] ?? null;
  const n = h?.novedad ?? null;
  const borrador = palabras.reduce((t, [a, b]) => t.replaceAll(a, b), h?.borrador ?? "");
  const verDic = dic ?? (tr ? null : diccionarios[0] ?? null);
  const lista = verDic?.novedades ?? comunes;
  const copiar = async (t: string) => {
    try { await navigator.clipboard.writeText(t); setCopiado("Copiado"); } catch { setCopiado("No se pudo copiar: selecciónelo a mano"); }
  };
  const elegir = (x: string) => { setManual(x); setCual(0); setCopiado(""); };
  const chips = <>{transportadoras.map((x) => <button key={x} className={`chip ${x === tr ? "activo" : ""}`} aria-pressed={x === tr} onClick={() => elegir(x)}>{x}</button>)}</>;

  return (
    <>
      <div className="panel" style={{ marginTop: 12, marginBottom: 12 }}>
        <h2>¿Qué quiso decir la transportadora?</h2>
        <p className="nota">Copie lo que escribió la transportadora y péguelo aquí. No se guarda ni se envía a ninguna parte.</p>
        <textarea id={id} aria-label="Texto de la transportadora" rows={3} value={texto} placeholder={`Ejemplo: ${ejemplo}`} onChange={(e) => { setTexto(e.target.value); setCual(0); setCopiado(""); }}
          style={{ width: "100%", margin: "8px 0", padding: "12px 14px", borderRadius: 14, border: "1px solid rgba(34,211,238,.45)", background: "rgba(2,8,23,.7)", color: "inherit", font: "inherit", fontSize: 16, resize: "vertical" }} />
        <div className="fila-controles"><span className="nota">Transportadora:</span>{chips}</div>
        <div aria-live="polite">
          {l && !tr && <p style={{ marginTop: 12, color: AMARILLO, fontWeight: 700 }}>Escoja la transportadora: cada una maneja la novedad de forma distinta.</p>}
          {l && tr && l.sinMovimiento && <p style={{ marginTop: 12, color: CIELO, fontWeight: 700 }}>La guía está quieta. Reclame a {tr} por la plataforma donde montó el pedido.</p>}
          {l && tr && l.estado && !h && (
            <div style={{ marginTop: 14 }}>
              <h3 style={{ margin: "0 0 4px", fontSize: 20, color: CIELO }}>Es un estado de la guía, no una novedad</h3>
              <p><b>{l.estado[0]}:</b> {l.estado[1]}</p>
            </div>
          )}
          {l && tr && h && (
            <div style={{ marginTop: 14 }}>
              <h3 style={{ margin: "0 0 4px", fontSize: 20 }}>{h.dice}</h3>
              <p className="nota">{n && !h.comun ? `En el diccionario de ${tr}: ${n.nombre}.` : dic ? `El diccionario de ${tr} no trae esta novedad.${n ? " Esta es la regla común." : ""}` : `Falta el diccionario propio de ${tr}.${n ? " Esta es la regla común." : ""}`}</p>
              {n && (
                <>
                  <p style={{ margin: "10px 0", fontWeight: 800, color: n.quien === "tienda" ? AMARILLO : VERDE }}>{n.quien === "tienda" ? "La tienda tiene que responder, después de hablar con el cliente." : n.quien === "transportadora" ? "No hay que responder: la gestiona la transportadora." : "Se sigue el caso por la plataforma."}</p>
                  <p><b>Qué hacer:</b> {n.como}</p>
                  {n.noHacer && <p style={{ marginTop: 6 }}><b>No hacer:</b> {n.noHacer}</p>}
                </>
              )}
              {dic && n?.quien === "tienda" && dic.plazos.length > 0 && <p className="nota">Plazos de {tr}: {dic.plazos.join(" ")}</p>}
              {h.borrador && n?.quien !== "transportadora" && (
                <div style={{ marginTop: 12 }}>
                  <p><b>Respuesta para copiar.</b> Complete lo que está entre corchetes después de hablar con el cliente:</p>
                  <p className="nota" style={{ userSelect: "all", margin: "6px 0 8px", fontSize: 14 }}>{borrador}</p>
                  <div className="fila-controles"><button className="chip" onClick={() => void copiar(borrador)}>Copiar respuesta</button><span className="nota">{copiado}</span></div>
                </div>
              )}
              {l.hallazgos.length > 1 && (
                <div className="fila-controles" style={{ marginTop: 12 }}>
                  <span className="nota">También puede ser:</span>
                  {l.hallazgos.map((x, i) => (x === h ? null : <button key={x.novedad?.nombre ?? x.dice} className="chip" onClick={() => { setCual(i); setCopiado(""); }}>{x.novedad?.nombre ?? x.dice}</button>))}
                </div>
              )}
            </div>
          )}
          {l && tr && !h && !l.estado && !l.sinMovimiento && <p style={{ marginTop: 14 }}><b style={{ color: AMARILLO }}>No lo reconozco.</b> Búsquelo en la lista de abajo o pídale a {tr} que lo explique.</p>}
        </div>
      </div>
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Significado de novedades · {verDic?.transportadora ?? `${tr ?? "todas"}, regla común`}</h2>
        <p className="nota">{verDic ? verDic.plazos.join(" ") : `Falta el diccionario propio${tr ? ` de ${tr}` : ""}: se usan las reglas comunes.`}</p>
        <div className="fila-controles">{chips}</div>
        <div className="rejilla" style={{ marginTop: 10 }}>
          {lista.map((x) => (
            <div key={x.nombre} className="caja" style={{ cursor: "default" }}>
              <div style={{ fontWeight: 800 }}>{x.nombre}</div>
              <div className="nota">{x.significa} {QUIEN[x.quien]}.</div>
              <div style={{ fontSize: 13, marginTop: 6 }}><b>Qué hacer:</b> {x.como}</div>
              {x.noHacer && <div style={{ fontSize: 13, marginTop: 6 }}><b>No hacer:</b> {x.noHacer}</div>}
            </div>
          ))}
        </div>
        {verDic && <details style={{ marginTop: 10 }}><summary style={{ cursor: "pointer", fontWeight: 700 }}>Estados de la guía en {verDic.transportadora}</summary>{verDic.estados.map(([a, b]) => <p key={a} style={{ margin: "6px 0", fontSize: 13 }}><b>{a}:</b> {b}</p>)}</details>}
      </div>
    </>
  );
}
