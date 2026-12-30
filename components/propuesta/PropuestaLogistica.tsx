"use client";

import { useState } from "react";
import { Bandera } from "@/components/Bandera";
import { PROPUESTAS, APELAR } from "@/lib/propuestas";
import { Logo } from "./Logo";
import { Cuadro, Filas, Partes, Tarjeta, secciones } from "./secciones";

/** Qué hay en el país con cada plataforma: costos, pagos y reglas, en pestañas. */
export function PropuestaLogistica({ pais }: { pais: string }) {
  const p = PROPUESTAS[pais];
  const [cual, setCual] = useState(0);
  const [vista, setVista] = useState("resumen");
  const [tr, setTr] = useState(0);
  const [copiado, setCopiado] = useState("");
  if (!p) return null;
  const varias = p.propuestas.length > 1;
  const x = p.propuestas[cual], s = secciones(p, x), abierta = s.find((y) => y.id === vista);
  const pestanas = [["resumen", "Resumen"], ["fletes", "Fletes por transportadora"], ...s.map((y) => [y.id, y.titulo])];
  const actual = pestanas.some(([v]) => v === vista) ? vista : "resumen";
  const copiar = async () => { try { await navigator.clipboard.writeText(APELAR.carta); setCopiado("Copiado"); } catch { setCopiado("No se pudo copiar: selecciónelo a mano"); } };
  return (
    <div className="panel prop" style={{ marginTop: 12 }} id="propuesta">
      <div className="prop-titulo">
        <h2><Bandera pais={p.pais} alto="1.1em" /> Propuesta logística de {p.pais}</h2>
        <a className="chip" href={`/propuesta/${pais}/${x.id}`} target="_blank" rel="noreferrer">Ver y descargar en PDF</a>
      </div>
      <div className="fila-controles" style={{ alignItems: "center" }}>
        <span className="nota" style={{ margin: 0 }}>Trabajar con:</span>
        {p.propuestas.map((y, i) => (
          <button key={y.id} className={`chip ${i === cual ? "activo" : ""}`} aria-pressed={i === cual} onClick={() => { setCual(i); setTr(0); }}>
            <Logo src={y.logo} />{y.plataforma}
          </button>
        ))}
        {p.pendientes.map((n) => <span key={n} className="nota" style={{ margin: 0 }}>{n}: pendiente, faltan sus costos</span>)}
      </div>
      <div className="fila-controles" style={{ marginBottom: 12 }}>{pestanas.map(([v, t]) => <button key={v} className={`chip ${v === actual ? "activo" : ""}`} aria-pressed={v === actual} onClick={() => setVista(v)}>{t}</button>)}</div>
      {actual === "resumen" && (
        <>
          {varias ? <Cuadro t={{ columnas: ["", ...p.propuestas.map((y) => y.plataforma)], filas: x.resumen.map(([n]) => { const k = n.replace(/^Transportadoras?$/, "Transportadora"); return [n, ...p.propuestas.map((y) => y.resumen.find(([m]) => m.replace(/^Transportadoras?$/, "Transportadora") === k)?.[1] ?? "sin dato")]; }) }} /> : <Filas filas={x.resumen} />}
          {p.ejemplo && <><h4>Ejemplo: {p.ejemplo.titulo.charAt(0).toLowerCase() + p.ejemplo.titulo.slice(1)}</h4><Cuadro t={{ ...p.ejemplo, nota: p.ejemplo.nota }} /></>}
          <Partes />
        </>
      )}
      {actual === "fletes" && (
        <>
          {x.transportadoras.length > 1 && <div className="fila-controles" style={{ marginBottom: 12 }}>{x.transportadoras.map((t, i) => <button key={t.nombre} className={`chip ${i === tr ? "activo" : ""}`} aria-pressed={i === tr} onClick={() => setTr(i)}>{t.nombre}</button>)}</div>}
          <Tarjeta t={x.transportadoras[tr] ?? x.transportadoras[0]} />
        </>
      )}
      {abierta?.cuerpo}
      {actual === "apelar" && <div className="fila-controles"><button className="chip" onClick={() => void copiar()}>Copiar mensaje</button><span className="nota" aria-live="polite">{copiado}</span></div>}
      <p className="nota">{x.impuestos ? `${x.impuestos} ` : ""}Fuente: {x.fuente}.</p>
    </div>
  );
}
