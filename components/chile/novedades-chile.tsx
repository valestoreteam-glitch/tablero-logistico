"use client";

import { useState } from "react";
import { LeerNovedadChile } from "@/components/chile/leer-novedad-chile";
import { CAS_CL } from "@/lib/chile-cas";
import { DICCIONARIOS_CL } from "@/lib/chile-diccionarios";

const QUIEN = { tienda: "La resuelve la tienda", transportadora: "La resuelve la transportadora", plataforma: "Por la plataforma" } as const;

/** Chile en Novedades: significado de cada novedad por transportadora y los reclamos por el CAS de Dropi. */
export function NovedadesChile() {
  const [tr, setTr] = useState(DICCIONARIOS_CL[0].transportadora);
  const d = DICCIONARIOS_CL.find((x) => x.transportadora === tr) ?? DICCIONARIOS_CL[0];
  const cas = CAS_CL;
  return (
    <>
      <LeerNovedadChile />
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Significado de novedades · {d.transportadora}</h2>
        <p className="nota">{d.plazos.join(" ")}</p>
        <div className="fila-controles">
          {DICCIONARIOS_CL.map((x) => <button key={x.id} className={`chip ${x.id === d.id ? "activo" : ""}`} onClick={() => setTr(x.transportadora)}>{x.transportadora}</button>)}
        </div>
        <div className="rejilla" style={{ marginTop: 10 }}>
          {d.novedades.map((n) => (
            <div key={n.nombre} className="caja" style={{ cursor: "default" }}>
              <div style={{ fontWeight: 800 }}>{n.nombre}</div>
              <div className="nota">{n.significa} {QUIEN[n.quien]}.</div>
              <div style={{ fontSize: 13, marginTop: 6 }}><b>Qué hacer:</b> {n.como}</div>
              {n.noHacer && <div style={{ fontSize: 13, marginTop: 6 }}><b>No hacer:</b> {n.noHacer}</div>}
            </div>
          ))}
        </div>
      </div>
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
    </>
  );
}
