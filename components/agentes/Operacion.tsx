"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import "@/components/agentes/agentes.css";
import { COLOR_EST, ListaDocumentos, Navegacion, TEXTO_EST, descargar, enlace } from "@/components/agentes/comun";
import { SeccionEstados, SeccionGlosario, SeccionKpisOficiales, SeccionProtocolos, SeccionReglasGenerales, TarjetasNovedades } from "@/components/agentes/secciones";
import { DOCUMENTOS } from "@/lib/agentes/documentos";
import { NOVEDADES_COMUNES } from "@/lib/agentes/novedades";
import { AGENTES } from "@/lib/agentes/paises";
import { paqueteMarkdown } from "@/lib/agentes/paquete";
import { useLineaODemo } from "@/lib/demo";
import { miles } from "@/lib/formato";
import { armarKpis, estadoKpi, fmtKpi, textoBrecha, type Kpi } from "@/lib/kpis";
import type { Bolsa } from "@/lib/medir";
import { COLOR_TR, paisPorNombre } from "@/lib/paises";

const IDS_MATRIZ = ["despacho", "entrega", "devolucion", "cancelacion", "novedad", "resueltas", "dias", "recaudo"];
const IDS_MINI = ["entrega", "devolucion", "novedad", "dias"];
const COLOR_MADUREZ = { completa: "#34d399", parcial: "#fbbf24", pendiente: "#94a3b8" };
const NOMBRE_MADUREZ = { completa: "Base completa", parcial: "Base parcial", pendiente: "Base pendiente" };

type Conteo = { pedidos: number; guias: number; abiertas: number; entregas: number; recaudos: number };

function contar(bolsa: Bolsa | null, pais?: string): Conteo {
  if (!bolsa) return { pedidos: 0, guias: 0, abiertas: 0, entregas: 0, recaudos: 0 };
  const es = (p: string) => !pais || p === pais;
  return {
    pedidos: bolsa.pedidos.filter((x) => es(x.pais)).length,
    guias: bolsa.guias.filter((x) => es(x.pais)).length,
    abiertas: bolsa.novedades.filter((x) => es(x.pais) && !x.fecha_cierre).length,
    entregas: bolsa.entregas.filter((x) => es(x.pais)).length,
    recaudos: bolsa.recaudos.filter((x) => es(x.pais)).length,
  };
}

const PESTANAS = [
  { id: "reglas", nombre: "Reglas generales" },
  { id: "kpis", nombre: "KPI, bono e incentivos" },
  { id: "estados", nombre: "Estados y formato" },
  { id: "protocolos", nombre: "Protocolos" },
  { id: "novedades", nombre: "Novedades comunes" },
  { id: "glosario", nombre: "Diccionario logístico" },
  { id: "documentos", nombre: "Documentos anexados" },
] as const;

export function Operacion() {
  const linea = useLineaODemo();
  const demo = linea.demo;
  const [sel, setSel] = useState<{ pais: string; k: Kpi } | null>(null);
  const [pestana, setPestana] = useState<(typeof PESTANAS)[number]["id"]>("reglas");

  const filas = useMemo(
    () =>
      AGENTES.map((a) => {
        const kpis = armarKpis(a.pais, "Todas", linea.bolsa);
        return { a, p: paisPorNombre(a.pais), kpis, conteo: contar(linea.bolsa, a.pais) };
      }),
    [linea.bolsa],
  );
  const total = contar(linea.bolsa);
  const activos = filas.filter((f) => f.conteo.pedidos + f.conteo.guias > 0).length;
  const enRojo = filas.reduce((n, f) => n + f.kpis.filter((k) => estadoKpi(k) === "rojo").length, 0);
  const colorLinea = linea.estado === "en_vivo" ? "#34d399" : linea.estado === "conectando" ? "#fbbf24" : "#fb7185";
  const textoLinea = linea.estado === "en_vivo" ? "En vivo" : linea.estado === "conectando" ? "Conectando" : "Sin conexión";

  const todos = () => descargar("AGENTES_LOGISTICOS_TODOS_LOS_PAISES.md", AGENTES.map((a) => paqueteMarkdown(a)).join("\n\n---\n\n"));

  return (
    <main className="ag-pagina">
      <Navegacion />
      <header className="ag-cabeza">
        <div>
          <p className="ag-ojo">Operación en simultáneo · 10 países</p>
          <h1>Agentes logísticos por país</h1>
          <p>Todo lo que tienen los bots de Grok Bot: KPI, diccionario logístico, reglas, cobertura y documentos anexados. Cada país abre su agente; arriba, la operación completa en vivo.</p>
        </div>
        <div className="ag-fila-btn">
          <span className="ag-vivo" style={{ ["--c" as string]: colorLinea }} title={linea.nota}>{textoLinea}</span>
          <Link className="ag-btn" href={enlace("/informes", demo)} data-accion="informes">Ver informes completos</Link>
          <button className="ag-btn ag-btn-primario" onClick={todos} data-accion="descargar-todos">Descargar los 10 paquetes</button>
        </div>
      </header>

      <section className="ag-panel" aria-label="Totales de la operación">
        <h2>Toda la operación ahora</h2>
        <p>{linea.nota || "Datos de la base logística, se actualizan solos."}</p>
        <div className="ag-totales">
          <div className="ag-total"><span>Pedidos</span><b>{miles(total.pedidos)}</b></div>
          <div className="ag-total"><span>Guías</span><b>{miles(total.guias)}</b></div>
          <div className="ag-total"><span>Novedades abiertas</span><b>{miles(total.abiertas)}</b></div>
          <div className="ag-total"><span>Entregas</span><b>{miles(total.entregas)}</b></div>
          <div className="ag-total"><span>Recaudos</span><b>{miles(total.recaudos)}</b></div>
          <div className="ag-total"><span>Países con movimiento</span><b>{activos} / 10</b></div>
          <div className="ag-total"><span>KPI en rojo</span><b style={{ color: enRojo ? "#fb7185" : "#34d399" }}>{enRojo}</b></div>
        </div>
      </section>

      <section className="ag-panel" aria-label="Semáforo de KPI por país">
        <h2>Semáforo de KPI por país</h2>
        <p>Toque una celda para ver la cifra, la meta, la fuente y qué debe hacer el agente.</p>
        <div className="ag-matriz">
          <table>
            <thead>
              <tr>
                <th>País</th>
                {filas[0]?.kpis.filter((k) => IDS_MATRIZ.includes(k.id)).map((k) => <th key={k.id}>{k.nombre}</th>)}
              </tr>
            </thead>
            <tbody>
              {filas.map(({ a, p, kpis }) => (
                <tr key={a.codigo}>
                  <td className="ag-mpais"><Link href={enlace(`/agentes/${a.codigo.toLowerCase()}`, demo)}>{p?.bandera} {a.pais}</Link></td>
                  {kpis.filter((k) => IDS_MATRIZ.includes(k.id)).map((k) => {
                    const est = estadoKpi(k);
                    const on = sel?.pais === a.pais && sel.k.id === k.id;
                    return (
                      <td key={k.id}>
                        <button style={{ ["--c" as string]: COLOR_EST[est], borderColor: on ? COLOR_EST[est] : undefined }} onClick={() => setSel(on ? null : { pais: a.pais, k })} data-celda={`${a.codigo}-${k.id}`} title={TEXTO_EST[est]}>
                          {k.valor == null ? "—" : fmtKpi(k, k.valor)}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sel && (
          <div className="ag-detalle-kpi" style={{ borderColor: COLOR_EST[estadoKpi(sel.k)] }} data-detalle="kpi">
            <p><b>{sel.pais} · {sel.k.nombre}:</b> {sel.k.valor == null ? "sin dato" : fmtKpi(sel.k, sel.k.valor)} (meta {sel.k.metaTxt}) · {TEXTO_EST[estadoKpi(sel.k)]} · {textoBrecha(sel.k)}{sel.k.enVivo ? " · dato en vivo" : ""}</p>
            <p><b>Fórmula:</b> {sel.k.formula}</p>
            <p><b>Fuente:</b> {sel.k.fuente}</p>
            {sel.k.valor == null && sel.k.pend && <p><b>Falta:</b> {sel.k.pend}</p>}
            <p><b>Qué hace el agente:</b> {sel.k.accion}</p>
            <div className="ag-fila-btn">
              <Link className="ag-btn ag-btn-primario" href={enlace(`/agentes/${agenteCodigo(sel.pais)}`, demo)}>Abrir agente de {sel.pais}</Link>
              <button className="ag-btn" onClick={() => setSel(null)} data-accion="cerrar-detalle">Cerrar</button>
            </div>
          </div>
        )}
      </section>

      <section className="ag-panel" aria-label="Agentes por país">
        <h2>Agentes de cada país</h2>
        <p>Movimiento en vivo, KPI principales y estado de la base de conocimiento de cada bot.</p>
        <div className="ag-paises">
          {filas.map(({ a, p, kpis, conteo }) => (
            <article key={a.codigo} className="ag-pais" style={{ ["--c" as string]: COLOR_MADUREZ[a.madurez] }} data-pais={a.codigo}>
              <header>
                <span className="ag-bandera">{p?.bandera}</span>
                <div>
                  <h3>{a.pais}</h3>
                  <small>{a.bot} · {p?.plataforma}</small>
                </div>
                <span className={`ag-madurez ag-madurez-${a.madurez}`}>{NOMBRE_MADUREZ[a.madurez]}</span>
              </header>
              <div className="ag-mini">
                {kpis.filter((k) => IDS_MINI.includes(k.id)).map((k) => (
                  <div key={k.id} style={{ ["--c" as string]: COLOR_EST[estadoKpi(k)] }} title={`${k.nombre}: ${TEXTO_EST[estadoKpi(k)]}`}>
                    <span>{k.nombre}</span>
                    <b>{k.valor == null ? "—" : fmtKpi(k, k.valor)}</b>
                  </div>
                ))}
              </div>
              <p className="ag-tenue" style={{ margin: 0 }}>
                En vivo: {miles(conteo.pedidos)} pedidos · {miles(conteo.guias)} guías · {miles(conteo.abiertas)} novedades abiertas · {miles(conteo.entregas)} entregas
              </p>
              <div className="ag-trs">
                {p && p.transp.length ? p.transp.map((t) => <span key={t} className="ag-tr" style={{ ["--c" as string]: COLOR_TR[t] ?? "#22d3ee" }}>{t}</span>) : <span className="ag-tenue">Transportadoras pendientes</span>}
              </div>
              <div className="ag-fila-btn" style={{ marginTop: "auto" }}>
                <Link className="ag-btn ag-btn-primario" href={enlace(`/agentes/${a.codigo.toLowerCase()}`, demo)} data-accion="abrir-agente">Abrir agente</Link>
                <Link className="ag-btn" href={enlace(`/informes?pais=${encodeURIComponent(a.pais)}`, demo)} data-accion="informes-pais">Informes</Link>
                <button className="ag-btn" onClick={() => descargar(`AGENTE_${a.codigo}_${a.pais.toUpperCase().replace(/\s/g, "_")}.md`, paqueteMarkdown(a))} data-accion="descargar-paquete">Descargar paquete</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="ag-panel" aria-label="Conocimiento común de los agentes">
        <h2>Conocimiento común de todos los agentes</h2>
        <p>Lo que comparten los 10 bots: reglas, KPI oficiales, protocolos, diccionario logístico y documentos.</p>
        <div className="ag-tabs" role="tablist">
          {PESTANAS.map((t) => (
            <button key={t.id} role="tab" aria-selected={pestana === t.id} className={`ag-tab ${pestana === t.id ? "ag-tab-on" : ""}`} onClick={() => setPestana(t.id)} data-pestana={t.id}>{t.nombre}</button>
          ))}
        </div>
        {pestana === "reglas" && <SeccionReglasGenerales />}
        {pestana === "kpis" && <SeccionKpisOficiales />}
        {pestana === "estados" && <SeccionEstados />}
        {pestana === "protocolos" && <SeccionProtocolos />}
        {pestana === "novedades" && (
          <>
            <p className="ag-tenue">Regla del dueño: los países sin diccionario propio aplican estas mismas reglas con sus transportadoras locales. Colombia tiene diccionarios por transportadora dentro de su agente.</p>
            <TarjetasNovedades novedades={NOVEDADES_COMUNES} />
          </>
        )}
        {pestana === "glosario" && <SeccionGlosario />}
        {pestana === "documentos" && <ListaDocumentos docs={DOCUMENTOS} />}
      </section>
    </main>
  );
}

function agenteCodigo(pais: string): string {
  return (AGENTES.find((a) => a.pais === pais)?.codigo ?? "co").toLowerCase();
}
