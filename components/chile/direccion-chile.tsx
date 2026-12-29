"use client";

import { useMemo, useState } from "react";
import { colorEntregaCL, CONDICIONES_CL, pct, TRANSPORTADORAS_CL, type ComunaCL } from "@/lib/chile";
import { leerDireccionCL } from "@/lib/chile-direccion";

const COLOR = { verde: "#34d399", amarillo: "#fbbf24", rojo: "#fb7185", pendiente: "#94a3b8", sin: "#475569" } as const;

/** Pegar una dirección de Chile y saber si hay cobertura y con qué transportadoras se puede despachar. */
export function DireccionChile() {
  const [texto, setTexto] = useState("");
  const [elegida, setElegida] = useState<ComunaCL | null>(null);
  const [copiado, setCopiado] = useState("");
  const l = useMemo(() => (texto.trim().length > 2 ? leerDireccionCL(texto) : null), [texto]);
  const comuna = elegida ?? l?.comuna ?? null;
  const opciones = l ? [l.comuna, ...l.otras].filter((c): c is ComunaCL => !!c) : [];
  const confirmar = !!l?.dudosa && !elegida;
  const llegan = comuna
    ? TRANSPORTADORAS_CL.map((nombre, i) => ({ nombre, cobertura: comuna.cobertura[i], entrega: comuna.entregas[i] ?? null })).filter((x) => x.cobertura !== "N").sort((a, b) => (b.entrega ?? -1) - (a.entrega ?? -1))
    : [];
  const noLlegan = comuna ? TRANSPORTADORAS_CL.filter((_, i) => comuna.cobertura[i] === "N") : [];
  const falta = l ? [...(!comuna || confirmar ? ["la comuna"] : []), ...(l.faltaNumero ? ["el número de la casa o edificio"] : [])] : [];
  const mensaje = `Hola, para enviar su pedido necesitamos confirmar ${falta.join(" y ")}. ¿Nos ayuda con ese dato, por favor?`;

  const copiar = async () => {
    try { await navigator.clipboard.writeText(mensaje); setCopiado("Copiado"); } catch { setCopiado("No se pudo copiar: selecciónelo a mano"); }
  };

  return (
    <div className="panel" style={{ marginBottom: 12 }}>
      <h2>¿Llegamos a esta dirección?</h2>
      <p className="nota">Pegue la dirección como la mandó el cliente. No se guarda ni se envía a ninguna parte.</p>
      <textarea
        id="direccion-chile" aria-label="Dirección del cliente en Chile" rows={3} value={texto} placeholder="Ejemplo: Los Aromos 234, depto 5, Maipú, Región Metropolitana"
        onChange={(e) => { setTexto(e.target.value); setElegida(null); setCopiado(""); }}
        style={{ width: "100%", marginTop: 8, padding: "12px 14px", borderRadius: 14, border: "1px solid rgba(34,211,238,.45)", background: "rgba(2,8,23,.7)", color: "inherit", font: "inherit", fontSize: 16, resize: "vertical" }}
      />
      <div aria-live="polite">
        {l && !comuna && <p style={{ marginTop: 10 }}><b style={{ color: COLOR.amarillo }}>No se reconoce la comuna.</b> Escríbala después de la dirección. Si está bien escrita y no aparece, es destino sin cobertura.</p>}
        {comuna && (
          <>
            <h3 style={{ margin: "14px 0 4px", fontSize: 20, color: confirmar ? COLOR.amarillo : llegan.length ? COLOR.verde : COLOR.rojo }}>
              {confirmar ? `¿La comuna es ${comuna.comuna}?` : llegan.length ? `Sí hay cobertura en ${comuna.comuna}` : `No hay cobertura en ${comuna.comuna}`}
            </h3>
            <p className="nota">Región: {comuna.region}.{confirmar ? ` ${l?.aviso}` : ""}</p>
            {(opciones.length > 1 || confirmar) && (
              <div className="fila-controles" style={{ margin: "8px 0" }}>
                {opciones.map((c) => <button key={`${c.region}-${c.comuna}`} className={`chip ${c === elegida || (!confirmar && c === comuna) ? "activo" : ""}`} onClick={() => setElegida(c)}>{c.comuna} · {c.region}</button>)}
              </div>
            )}
            {llegan.length > 0 && <p style={{ margin: "10px 0 8px", fontWeight: 700 }}>{confirmar ? `Si es ${comuna.comuna}, se puede despachar con:` : "Se puede despachar con:"}</p>}
            <div className="rejilla">
              {llegan.map((x) => (
                <div key={x.nombre} className="caja" style={{ cursor: "default", borderColor: COLOR[colorEntregaCL(x.entrega)] }}>
                  <div style={{ fontWeight: 800, fontSize: 17 }}>{x.nombre}</div>
                  <div style={{ fontWeight: 700, color: COLOR[colorEntregaCL(x.entrega)] }}>{x.entrega === null ? "Sin dato de entregas" : `${pct(x.entrega)} entregado`}</div>
                  <div className="nota">{x.cobertura === "S" ? "Solo SIN recaudo: el cliente paga antes" : "Con recaudo y sin recaudo"}</div>
                  {CONDICIONES_CL[x.nombre].filter((c) => /Recaudo|Hasta|intentos|Paga/.test(c)).map((c) => <div key={c} className="nota">{c}</div>)}
                </div>
              ))}
            </div>
            {llegan.length > 0 && <p className="nota" style={{ marginTop: 8 }}>Primero la que más entrega en esa comuna (semáforo de Dropi, julio de 2026).{noLlegan.length ? ` No llegan: ${noLlegan.join(", ")}.` : ""}</p>}
          </>
        )}
        {l && falta.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <p><b>Antes de montar la guía falta {falta.join(" y ")}.</b> Mensaje para el cliente:</p>
            <p className="nota" style={{ userSelect: "all" }}>{mensaje}</p>
            <div className="fila-controles"><button className="chip" onClick={() => void copiar()}>Copiar mensaje</button><span className="nota">{copiado}</span></div>
          </div>
        )}
      </div>
    </div>
  );
}
