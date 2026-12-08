"use client";

import { useState } from "react";
import { ESTADOS_VALIDACION, FORMATO_RESPUESTA, GLOSARIO, INCENTIVOS, KPIS_OFICIALES, KPIS_SEGUIMIENTO, PLANILLA_KPI, PROTOCOLOS, REGLAS_GENERALES } from "@/lib/agentes/conocimiento";
import { BotonCopiar } from "@/components/agentes/comun";
import type { Novedad } from "@/lib/agentes/novedades";

const sinT = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function SeccionReglasGenerales() {
  return (
    <div className="ag-reglas">
      {REGLAS_GENERALES.map((r, i) => (
        <div key={r.titulo} className="ag-regla" style={{ ["--c" as string]: ["#22d3ee", "#a78bfa", "#f472b6", "#34d399", "#fbbf24", "#60a5fa"][i % 6] }}>
          <h4>{r.titulo}</h4>
          <p>{r.texto}</p>
        </div>
      ))}
    </div>
  );
}

export function SeccionEstados() {
  return (
    <>
      <div className="ag-estados">
        {ESTADOS_VALIDACION.map((e) => (
          <div key={e.n} className="ag-estado" style={{ ["--c" as string]: e.color }}>
            <b>{e.n}. {e.nombre}</b>
            {e.cuando}
          </div>
        ))}
      </div>
      <h3>Formato de respuesta del agente</h3>
      <pre className="ag-pre">{FORMATO_RESPUESTA}</pre>
      <div className="ag-fila-btn"><BotonCopiar texto={FORMATO_RESPUESTA} etiqueta="Copiar formato" /></div>
    </>
  );
}

export function SeccionKpisOficiales() {
  return (
    <>
      <div className="ag-tabla-envuelta">
        <table className="ag-tabla">
          <thead>
            <tr><th>Indicador</th><th>Fórmula</th><th>Meta</th><th>Semáforo</th><th>Bono</th></tr>
          </thead>
          <tbody>
            {KPIS_OFICIALES.map((k) => (
              <tr key={k.id}>
                <td><b>{k.nombre}</b>{k.nota && <div className="ag-tenue">{k.nota}</div>}</td>
                <td>{k.formula}</td>
                <td>{k.meta}</td>
                <td>{k.alerta}</td>
                <td>{k.bono ? "Sí" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ag-col2">
        <div>
          <h3>Planilla diaria de KPI</h3>
          <ul className="ag-lista">
            <li><b>Jornada:</b> {PLANILLA_KPI.jornada}</li>
            <li><b>Cómo se llena:</b> {PLANILLA_KPI.como}</li>
            <li><b>Bono:</b> {PLANILLA_KPI.bono}</li>
          </ul>
          <h3>Indicadores de seguimiento</h3>
          <ul className="ag-lista">{KPIS_SEGUIMIENTO.map((k) => <li key={k}>{k}</li>)}</ul>
        </div>
        <div>
          <h3>Razones de no montaje</h3>
          <ul className="ag-lista">{PLANILLA_KPI.razonesNoMontaje.map((k) => <li key={k}>{k}</li>)}</ul>
          <h3>Causas de novedad</h3>
          <ul className="ag-lista">{PLANILLA_KPI.causasNovedad.map((k) => <li key={k}>{k}</li>)}</ul>
          <h3>Motivos de no solución</h3>
          <ul className="ag-lista">{PLANILLA_KPI.motivosNoSolucion.map((k) => <li key={k}>{k}</li>)}</ul>
        </div>
      </div>
      <h3>Incentivos del equipo</h3>
      <div className="ag-col2">
        {INCENTIVOS.map((inc) => (
          <div key={inc.cargo} className="ag-regla">
            <h4>{inc.cargo}</h4>
            <p>{inc.base}. {inc.variable}.</p>
            <table className="ag-tabla">
              <thead><tr><th>Resultado</th><th>Pago</th></tr></thead>
              <tbody>{inc.tramos.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
            </table>
          </div>
        ))}
      </div>
    </>
  );
}

export function SeccionProtocolos() {
  const [abierto, setAbierto] = useState(PROTOCOLOS[0]?.id ?? "");
  const p = PROTOCOLOS.find((x) => x.id === abierto) ?? PROTOCOLOS[0];
  const texto = `${p.titulo}\n${p.pasos.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;
  return (
    <>
      <div className="ag-filtros">
        {PROTOCOLOS.map((x) => (
          <button key={x.id} className={`ag-chip ${x.id === p.id ? "ag-chip-on" : ""}`} onClick={() => setAbierto(x.id)} data-protocolo={x.id}>{x.titulo}</button>
        ))}
      </div>
      <div className="ag-regla">
        <h4>{p.titulo}</h4>
        <ol className="ag-lista">{p.pasos.map((s) => <li key={s}>{s}</li>)}</ol>
        <p className="ag-tenue">Fuente: {p.fuente}</p>
        <div className="ag-fila-btn"><BotonCopiar texto={texto} etiqueta="Copiar protocolo" /></div>
      </div>
    </>
  );
}

export function SeccionGlosario() {
  const [q, setQ] = useState("");
  const lista = GLOSARIO.filter((g) => !q.trim() || sinT(`${g.termino} ${g.significado}`).includes(sinT(q.trim())));
  return (
    <>
      <div className="ag-filtros">
        <input className="ag-input" placeholder="Buscar término (guía, novedad, recaudo…)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar en el glosario" />
      </div>
      <p className="ag-tenue">{lista.length} de {GLOSARIO.length} términos.</p>
      <div className="ag-glosario">
        {lista.map((g) => (
          <div key={g.termino}><b>{g.termino}</b><span>{g.significado}</span></div>
        ))}
      </div>
    </>
  );
}

const QUIEN_TXT: Record<string, string> = { tienda: "La tienda", transportadora: "Transportadora", plataforma: "Plataforma" };

export function TarjetasNovedades({ novedades }: { novedades: Novedad[] }) {
  return (
    <div className="ag-novedades">
      {novedades.map((n) => (
        <div key={n.nombre} className="ag-novedad">
          <h4>{n.nombre}<span className={`ag-quien ag-quien-${n.quien}`}>{QUIEN_TXT[n.quien]}</span></h4>
          <p>{n.significa}</p>
          <p><b>Cómo:</b> {n.como}</p>
          {n.noHacer && <p><b>No hacer:</b> {n.noHacer}</p>}
        </div>
      ))}
    </div>
  );
}
