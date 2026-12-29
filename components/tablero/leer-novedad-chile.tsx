"use client";

import { useMemo, useState } from "react";
import { agentePorCodigo } from "@/lib/agentes/paises";
import { TRANSPORTADORAS_CL } from "@/lib/chile";
import { detectarTransportadora, leerNovedadCL } from "@/lib/chile-novedad";

const VERDE = "#34d399", AMARILLO = "#fbbf24", CIELO = "#38bdf8";

/** Pegar lo que escribió la transportadora y saber qué significa, quién lo resuelve y qué hacer. */
export function LeerNovedadChile({ inicial = null }: { inicial?: string | null }) {
  const [texto, setTexto] = useState("");
  const [manual, setManual] = useState<string | null>(null);
  const [cual, setCual] = useState(0);
  const [copiado, setCopiado] = useState("");
  const deFiltro = inicial && TRANSPORTADORAS_CL.includes(inicial) ? inicial : null;
  const tr = manual ?? detectarTransportadora(texto) ?? deFiltro;
  const l = useMemo(() => (texto.trim().length > 3 ? leerNovedadCL(texto, tr) : null), [texto, tr]);
  const h = l?.hallazgos[cual] ?? l?.hallazgos[0] ?? null;
  const n = h?.novedad ?? null;
  const motivos = agentePorCodigo("cl")?.reclamos?.motivos ?? [];
  const motivo = motivos.find(([m]) => m === l?.cas);
  const informar = motivos.find(([m]) => m === "Informar novedad");

  const copiar = async (t: string) => {
    try { await navigator.clipboard.writeText(t); setCopiado("Copiado"); } catch { setCopiado("No se pudo copiar: selecciónelo a mano"); }
  };
  const cambiar = () => { setCual(0); setCopiado(""); };

  return (
    <div className="panel" style={{ marginTop: 12, marginBottom: 12 }}>
      <h2>¿Qué quiso decir la transportadora?</h2>
      <p className="nota">Copie de Dropi lo que escribió la transportadora y péguelo aquí. No se guarda ni se envía a ninguna parte.</p>
      <textarea
        id="novedad-chile" aria-label="Texto de la transportadora" rows={3} value={texto} placeholder="Ejemplo: se visita domicilio, cliente no cuenta con efectivo"
        onChange={(e) => { setTexto(e.target.value); cambiar(); }}
        style={{ width: "100%", margin: "8px 0", padding: "12px 14px", borderRadius: 14, border: "1px solid rgba(34,211,238,.45)", background: "rgba(2,8,23,.7)", color: "inherit", font: "inherit", fontSize: 16, resize: "vertical" }}
      />
      <div className="fila-controles">
        <span className="nota">Transportadora:</span>
        {TRANSPORTADORAS_CL.map((x) => <button key={x} className={`chip ${x === tr ? "activo" : ""}`} aria-pressed={x === tr} onClick={() => { setManual(x); cambiar(); }}>{x}</button>)}
      </div>
      <div aria-live="polite">
        {l && !tr && <p style={{ marginTop: 12, color: AMARILLO, fontWeight: 700 }}>Escoja la transportadora: cada una maneja la novedad de forma distinta.</p>}
        {l && tr && motivo && (
          <div style={{ marginTop: 14 }}>
            <h3 style={{ margin: "0 0 4px", fontSize: 20, color: CIELO }}>Este caso va por el CAS: {motivo[0]}</h3>
            <p>{motivo[1]}</p>
          </div>
        )}
        {l && tr && l.estado && !h && (
          <div style={{ marginTop: 14 }}>
            <h3 style={{ margin: "0 0 4px", fontSize: 20, color: CIELO }}>Es un estado de la guía, no una novedad</h3>
            <p><b>{l.estado[0]}:</b> {l.estado[1]} Si lleva más de 24 horas sin moverse, se puede abrir un CAS por orden sin movimiento.</p>
          </div>
        )}
        {l && tr && h && (
          <div style={{ marginTop: 14 }}>
            <h3 style={{ margin: "0 0 4px", fontSize: 20 }}>{h.dice}</h3>
            {n ? (
              <>
                <p className="nota">En el diccionario de {tr}: {n.nombre}.</p>
                <p style={{ margin: "10px 0", fontWeight: 800, color: n.quien === "tienda" ? AMARILLO : VERDE }}>
                  {n.quien === "tienda" ? "La tienda tiene que responder en Novedades de Dropi, en máximo 72 horas hábiles." : n.quien === "transportadora" ? "No hay que responder: la gestiona la transportadora." : "Se sigue el caso con Dropi."}
                </p>
                <p><b>Qué hacer:</b> {n.como}</p>
                {n.noHacer && <p style={{ marginTop: 6 }}><b>No hacer:</b> {n.noHacer}</p>}
                {n.quien === "tienda" && h.borrador && (
                  <div style={{ marginTop: 12 }}>
                    <p><b>Respuesta para Dropi.</b> Complete lo que está entre corchetes después de hablar con el cliente:</p>
                    <p className="nota" style={{ userSelect: "all", margin: "6px 0 8px", fontSize: 14 }}>{h.borrador}</p>
                    <div className="fila-controles"><button className="chip" onClick={() => void copiar(h.borrador)}>Copiar respuesta</button><span className="nota">{copiado}</span></div>
                  </div>
                )}
              </>
            ) : <p>El diccionario de {tr} no trae esta novedad. Para pedir más detalles se abre un CAS con el motivo Informar novedad.</p>}
            {l.hallazgos.length > 1 && (
              <div className="fila-controles" style={{ marginTop: 12 }}>
                <span className="nota">También puede ser:</span>
                {l.hallazgos.map((x, i) => (x === h ? null : <button key={`${x.novedad?.nombre ?? x.dice}`} className="chip" onClick={() => { setCual(i); setCopiado(""); }}>{x.novedad?.nombre ?? x.dice}</button>))}
              </div>
            )}
          </div>
        )}
        {l && tr && !h && !motivo && !l.estado && (
          <div style={{ marginTop: 14 }}>
            <h3 style={{ margin: "0 0 4px", fontSize: 20, color: AMARILLO }}>No lo reconozco en el diccionario de {tr}</h3>
            <p>Búsquelo en la lista de novedades. Si la guía está en Novedad y el texto no es claro, abra un CAS con el motivo Informar novedad. {informar?.[1]}</p>
          </div>
        )}
      </div>
    </div>
  );
}
