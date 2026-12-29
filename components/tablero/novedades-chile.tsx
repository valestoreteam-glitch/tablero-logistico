"use client";

import { Caja } from "@/components/tablero/piezas";
import { LeerNovedadChile } from "@/components/tablero/leer-novedad-chile";
import { useT } from "@/components/tablero/contexto";
import { agentePorCodigo } from "@/lib/agentes/paises";
import { DICCIONARIOS_CL } from "@/lib/agentes/novedades-chile";

const QUIEN = { tienda: "La resuelve la tienda", transportadora: "La resuelve la transportadora", plataforma: "Por la plataforma" } as const;

/** Chile en Novedades: significado de cada novedad por transportadora y los reclamos por el CAS de Dropi. */
export function NovedadesChile() {
  const { tr, setTr, abrir } = useT();
  const d = DICCIONARIOS_CL.find((x) => x.transportadora === tr) ?? DICCIONARIOS_CL[0];
  const cas = agentePorCodigo("cl")?.reclamos;
  return (
    <>
      <LeerNovedadChile inicial={tr} />
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Significado de novedades · {d.transportadora}</h2>
        <p className="nota">{d.plazos.join(" ")}</p>
        <div className="fila-controles">
          {DICCIONARIOS_CL.map((x) => <button key={x.id} className={`chip ${x.id === d.id ? "activo" : ""}`} onClick={() => setTr(x.transportadora)}>{x.transportadora}</button>)}
        </div>
        <div className="rejilla" style={{ marginTop: 10 }}>
          {d.novedades.map((n) => (
            <Caja key={n.nombre} onClick={() => abrir({ titulo: `${d.transportadora}: ${n.nombre}`, texto: `${n.significa} Qué hacer: ${n.como}${n.noHacer ? ` No hacer: ${n.noHacer}` : ""}` })}>
              <div style={{ fontWeight: 800 }}>{n.nombre}</div>
              <div className="nota">{n.significa} {QUIEN[n.quien]}.</div>
              <div style={{ fontSize: 13, marginTop: 6 }}><b>Qué hacer:</b> {n.como}</div>
            </Caja>
          ))}
        </div>
      </div>
      {cas && (
        <div className="panel" style={{ marginTop: 12 }}>
          <h2>{cas.titulo}</h2>
          <p className="nota">{cas.resumen}</p>
          <div className="rejilla-2">
            <ol style={{ listStyle: "decimal", paddingLeft: 20, display: "grid", gap: 6 }}>{cas.pasos.map((x) => <li key={x}>{x}</li>)}</ol>
            <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
              {cas.motivos.map(([m, x]) => <div key={m}><b>{m}.</b> {x}</div>)}
              {cas.ojo.map((x) => <div key={x} className="nota">{x}</div>)}
            </div>
          </div>
          <div className="fila-controles" style={{ marginTop: 10 }}>{cas.enlaces.map(([t, u]) => <a key={u} className="chip" href={u} target="_blank" rel="noreferrer">{t}</a>)}</div>
        </div>
      )}
    </>
  );
}
