"use client";

import { useState } from "react";
import { Bandera } from "@/components/Bandera";
import { PROPUESTAS, APELAR } from "@/lib/propuestas";
import { Logo } from "./Logo";
import { Filas, Partes, Tarjeta, secciones } from "./secciones";

/** Qué hay en el país con cada plataforma: costos, pagos y reglas, en pestañas. */
export function PropuestaLogistica({ pais, solo }: { pais: string; /** Muestra solo lo de esa plataforma. */ solo?: string }) {
  const p = PROPUESTAS[pais];
  const [cual, setCual] = useState(0);
  const [vista, setVista] = useState("resumen");
  const [tr, setTr] = useState(0);
  const [copiado, setCopiado] = useState("");
  const propuestas = p?.propuestas.filter((y) => !solo || y.id === solo) ?? [];
  if (!p || !propuestas.length) return null;
  const x = propuestas[cual], s = secciones(p, x), abierta = s.find((y) => y.id === vista);
  const pestanas = [["resumen", "Resumen"], ["fletes", "Fletes por transportadora"], ...s.map((y) => [y.id, y.titulo])];
  const actual = pestanas.some(([v]) => v === vista) ? vista : "resumen";
  const copiar = async () => { try { await navigator.clipboard.writeText(APELAR.carta); setCopiado("Copiado"); } catch { setCopiado("No se pudo copiar: selecciónelo a mano"); } };
  return (
    <div className="panel prop" style={{ marginTop: 12 }} id="propuesta">
      <div className="prop-titulo">
        <h2><Bandera pais={p.pais} alto="1.1em" /> Propuesta logística de {p.pais}{solo ? ` con ${x.plataforma}` : ""}</h2>
        <a className="chip" href={`/propuesta/${pais}/${x.id}`} target="_blank" rel="noreferrer">Ver y descargar en PDF</a>
      </div>
      {!solo && <div className="fila-controles" style={{ alignItems: "center" }}>
        <span className="nota" style={{ margin: 0 }}>Trabajar con:</span>
        {propuestas.map((y, i) => (
          <button key={y.id} className={`chip ${i === cual ? "activo" : ""}`} aria-pressed={i === cual} onClick={() => { setCual(i); setTr(0); }}>
            <Logo src={y.logo} />{y.plataforma}
          </button>
        ))}
        {p.pendientes.map((n) => <span key={n} className="nota" style={{ margin: 0 }}>{n}: pendiente, faltan sus costos</span>)}
      </div>}
      <div className="fila-controles" style={{ marginBottom: 12 }}>{pestanas.map(([v, t]) => <button key={v} className={`chip ${v === actual ? "activo" : ""}`} aria-pressed={v === actual} onClick={() => setVista(v)}>{t}</button>)}</div>
      {actual === "resumen" && (
        <>
          <Filas filas={x.resumen} />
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
