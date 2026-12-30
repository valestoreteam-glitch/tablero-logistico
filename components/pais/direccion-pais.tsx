"use client";

import { useMemo, useState } from "react";
import { limpio, type LecturaLugar, type Lugar } from "@/lib/leer-direccion";
import { COL, type Est } from "@/lib/paises";

export type Tarjeta = { nombre: string; color: Est; titular: string; lineas: string[] };
export type Respuesta = { hay: boolean; avisos: { color: Est; texto: string }[]; tarjetas: Tarjeta[]; nota: string; oficinas: { nombre: string; texto: string }[]; /** Título de la lista de abajo, si no es de oficinas. */ listaTxt?: string; /** Agencias para retirar, cuando la lista de arriba es de otra cosa. */ agencias?: { nombre: string; texto: string }[] };

const campo = { width: "100%", marginTop: 8, padding: "12px 14px", borderRadius: 14, border: "1px solid rgba(34,211,238,.45)", background: "rgba(2,8,23,.7)", color: "inherit", font: "inherit", fontSize: 16, resize: "vertical" } as const;

/** Pegar una dirección y saber si hay cobertura y con qué transportadoras se puede despachar. Cada país pasa su lector y su respuesta. */
export function DireccionPais<L extends Lugar>({ id, lugarTxt, ejemplo, leer, responder, fuera, fueraNota, sector, numeroTxt = "la dirección con número", sinTxt = "Si está bien escrito y no aparece, es destino sin cobertura.", division = "departamento" }: {
  id: string;
  /** Cómo se llama el lugar que decide la cobertura: ciudad, municipio, comuna. */
  lugarTxt: string;
  ejemplo: string;
  leer: (texto: string) => LecturaLugar<L>;
  responder: (lugar: L, texto: string) => Respuesta;
  fuera?: (texto: string) => string | null;
  /** Otra fuente que sí trae ese destino de fuera de la base. */
  fueraNota?: (texto: string) => string | null;
  /** Dato del sector que siempre hay que pedir: barrio, zona, colonia. */
  sector?: { re: RegExp; txt: string };
  numeroTxt?: string;
  /** Qué quiere decir que el lugar no aparezca en la base. */
  sinTxt?: string;
  division?: string;
}) {
  const [texto, setTexto] = useState("");
  const [elegido, setElegido] = useState<L | null>(null);
  const [copiado, setCopiado] = useState("");
  const l = useMemo(() => (texto.trim().length > 2 ? leer(texto) : null), [texto, leer]);
  const sinBase = useMemo(() => (l && fuera && (!l.lugar || l.dudoso) ? fuera(texto) : null), [l, fuera, texto]);
  const lugar = elegido ?? (sinBase ? null : l?.lugar ?? null);
  const r = useMemo(() => (lugar ? responder(lugar, texto) : null), [lugar, responder, texto]);
  const confirmar = !!l?.dudoso && !elegido && !sinBase;
  const opciones = l && !sinBase ? [l.lugar, ...l.otros].filter((x): x is L => !!x) : [];
  const donde = (x: L) => (x.deps.length ? `${x.nombre}, ${x.deps.join(" o ")}` : x.nombre);
  const falta = l && !sinBase ? [
    ...(!lugar || confirmar ? [`${["ciudad", "localidad"].includes(lugarTxt) ? `la ${lugarTxt}` : `el ${lugarTxt}`} con su ${division}`] : []),
    ...(l.faltaNumero ? [numeroTxt] : []),
    ...(sector && !sector.re.test(limpio(texto)) ? [sector.txt] : []),
  ] : [];
  const lista = falta.length > 1 ? `${falta.slice(0, -1).join(", ")} y ${falta.at(-1)}` : falta[0];
  const mensaje = `Hola, para enviar su pedido necesitamos confirmar ${lista}. ¿Nos ayuda con ese dato, por favor?`;
  const copiar = async () => {
    try { await navigator.clipboard.writeText(mensaje); setCopiado("Copiado"); } catch { setCopiado("No se pudo copiar: selecciónelo a mano"); }
  };

  return (
    <div className="panel" style={{ marginBottom: 12 }}>
      <h2>¿Llegamos a esta dirección?</h2>
      <p className="nota">Pegue la dirección como la mandó el cliente. No se guarda ni se envía a ninguna parte.</p>
      <textarea id={id} aria-label="Dirección del cliente" rows={3} value={texto} placeholder={`Ejemplo: ${ejemplo}`} style={campo} onChange={(e) => { setTexto(e.target.value); setElegido(null); setCopiado(""); }} />
      <div aria-live="polite">
        {sinBase && !elegido && <h3 style={{ margin: "14px 0 4px", fontSize: 20, color: COL.rojo }}>{sinBase} no está en la base: destino sin cobertura</h3>}
        {sinBase && !elegido && fueraNota?.(texto) && <p style={{ margin: "8px 0", color: COL.amarillo }}>{fueraNota(texto)}</p>}
        {l && !lugar && !sinBase && <p style={{ marginTop: 10 }}><b style={{ color: COL.amarillo }}>No se reconoce {["ciudad", "localidad"].includes(lugarTxt) ? `la ${lugarTxt}` : `el ${lugarTxt}`}.</b> Escriba el nombre después de la dirección. {sinTxt}</p>}
        {lugar && r && (
          <>
            <h3 style={{ margin: "14px 0 4px", fontSize: 20, color: confirmar ? COL.amarillo : r.hay ? COL.verde : COL.rojo }}>{confirmar ? `¿Es ${donde(lugar)}?` : r.hay ? `Sí hay cobertura en ${donde(lugar)}` : `No hay cobertura en ${donde(lugar)}`}</h3>
            {confirmar && <p className="nota">{l?.aviso}</p>}
            {opciones.length > 1 && <div className="fila-controles" style={{ margin: "8px 0" }}>{opciones.map((x, i) => <button key={i} className={`chip ${x === elegido || (!confirmar && x === lugar) ? "activo" : ""}`} onClick={() => setElegido(x)}>{donde(x)}</button>)}</div>}
            {confirmar && opciones.length === 1 && <div className="fila-controles" style={{ margin: "8px 0" }}><button className="chip" onClick={() => setElegido(lugar)}>Sí, es {lugar.nombre}</button></div>}
            {r.avisos.map((a) => <p key={a.texto} style={{ margin: "8px 0", fontWeight: 700, color: COL[a.color] }}>{a.texto}</p>)}
            <div className="rejilla">
              {r.tarjetas.map((x) => (
                <div key={x.nombre} className="caja" style={{ cursor: "default", borderColor: COL[x.color] }}>
                  <div style={{ fontWeight: 800, fontSize: 17 }}>{x.nombre}</div>
                  <div style={{ fontWeight: 700, color: x.color === "pendiente" ? "#94a3b8" : COL[x.color] }}>{x.titular}</div>
                  {x.lineas.map((c) => <div key={c} className="nota">{c}</div>)}
                </div>
              ))}
            </div>
            <p className="nota" style={{ marginTop: 8 }}>{r.nota}</p>
            {[{ v: r.oficinas, t: r.listaTxt ?? `Retiro en oficina: ${r.oficinas.length} ${r.oficinas.length === 1 ? "punto" : "puntos"}` }, { v: r.agencias ?? [], t: `Agencias para retirar: ${r.agencias?.length}` }].filter((x) => x.v.length > 0).map((x) => (
              <details key={x.t} style={{ marginTop: 8 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700 }}>{x.t}</summary>
                <div style={{ maxHeight: 260, overflowY: "auto", marginTop: 6 }}>{x.v.map((o, i) => <p key={i} style={{ margin: "6px 0", fontSize: 13 }}><b>{o.nombre}.</b> {o.texto}</p>)}</div>
              </details>
            ))}
          </>
        )}
        {l && falta.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <p><b>Antes de montar la guía falta {lista}.</b> Mensaje para el cliente:</p>
            <p className="nota" style={{ userSelect: "all" }}>{mensaje}</p>
            <div className="fila-controles"><button className="chip" onClick={() => void copiar()}>Copiar mensaje</button><span className="nota">{copiado}</span></div>
          </div>
        )}
      </div>
    </div>
  );
}
