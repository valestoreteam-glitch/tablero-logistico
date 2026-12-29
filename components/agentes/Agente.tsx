"use client";

import { LeerNovedadChile } from "@/components/tablero/leer-novedad-chile";
import { DireccionChile } from "@/components/tablero/direccion-chile";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import "@/components/agentes/agentes.css";
import { BotonCopiar, COLOR_EST, ListaDocumentos, Medidor, Navegacion, TEXTO_EST, descargar, enlace } from "@/components/agentes/comun";
import { SeccionEstados, SeccionGlosario, SeccionKpisOficiales, SeccionProtocolos, SeccionReglasGenerales, TarjetasNovedades } from "@/components/agentes/secciones";
import { ESTRUCTURA_DIRECCION } from "@/lib/agentes/conocimiento";
import { documentosDe } from "@/lib/agentes/documentos";
import { DICC_POR_ID, NOVEDADES_COMUNES, type Quien } from "@/lib/agentes/novedades";
import { AGENTES, type AgentePais } from "@/lib/agentes/paises";
import { fichaVendedor, paqueteMarkdown } from "@/lib/agentes/paquete";
import { useLineaODemo } from "@/lib/demo";
import { miles } from "@/lib/formato";
import { armarKpis, estadoKpi, fmtKpi, textoBrecha } from "@/lib/kpis";
import { COLOR_TR, paisPorNombre } from "@/lib/paises";

const PESTANAS = [
  { id: "resumen", nombre: "Resumen y KPI" },
  { id: "reglas", nombre: "Reglas" },
  { id: "kpis", nombre: "KPI e incentivos" },
  { id: "diccionario", nombre: "Diccionario logístico" },
  { id: "cobertura", nombre: "Cobertura" },
  { id: "documentos", nombre: "Documentos" },
  { id: "vendedor", nombre: "Ficha del vendedor" },
  { id: "grok", nombre: "Cargar en Grok Bot" },
] as const;
type Pestana = (typeof PESTANAS)[number]["id"];

const sinT = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const COLOR_TONO = { ok: "#34d399", medio: "#fbbf24", no: "#fb7185", info: "#60a5fa" };

export function Agente({ agente }: { agente: AgentePais }) {
  const a = agente;
  const p = paisPorNombre(a.pais);
  const linea = useLineaODemo();
  const demo = linea.demo;
  const [pestana, setPestana] = useState<Pestana>("resumen");
  const [kpiSel, setKpiSel] = useState<string | null>(null);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("pestana");
    if (t && PESTANAS.some((x) => x.id === t)) setPestana(t as Pestana);
  }, []);
  const cambiar = (t: Pestana) => {
    setPestana(t);
    const u = new URL(window.location.href);
    u.searchParams.set("pestana", t);
    window.history.replaceState(null, "", u.toString());
  };

  const kpis = useMemo(() => armarKpis(a.pais, "Todas", linea.bolsa), [a.pais, linea.bolsa]);
  const k = kpis.find((x) => x.id === kpiSel) ?? null;
  const conteo = useMemo(() => {
    const b = linea.bolsa;
    if (!b) return null;
    return {
      pedidos: b.pedidos.filter((x) => x.pais === a.pais).length,
      guias: b.guias.filter((x) => x.pais === a.pais).length,
      abiertas: b.novedades.filter((x) => x.pais === a.pais && !x.fecha_cierre).length,
      entregas: b.entregas.filter((x) => x.pais === a.pais).length,
    };
  }, [a.pais, linea.bolsa]);
  const nombreArchivo = `AGENTE_${a.codigo}_${a.pais.toUpperCase().replace(/\s/g, "_")}.md`;

  return (
    <main className="ag-pagina">
      <Navegacion />
      <div className="ag-paises-sel" aria-label="Cambiar de país">
        {AGENTES.map((x) => (
          <Link key={x.codigo} href={enlace(`/agentes/${x.codigo.toLowerCase()}`, demo)} className={`ag-chip ${x.codigo === a.codigo ? "ag-chip-on" : ""}`} data-cambiar-pais={x.codigo}>
            {paisPorNombre(x.pais)?.bandera} {x.pais}
          </Link>
        ))}
      </div>
      <header className="ag-cabeza">
        <div>
          <p className="ag-ojo">Agente logístico · {a.bot}</p>
          <h1>{p?.bandera} {a.pais}</h1>
          <p>{p?.plataforma} · moneda {p?.moneda} · base de conocimiento {a.madurez}. {a.datosEnVivo}</p>
        </div>
        <div className="ag-fila-btn">
          <Link className="ag-btn" href={enlace("/agentes", demo)} data-accion="volver">← Toda la operación</Link>
          <Link className="ag-btn" href={enlace(`/informes?pais=${encodeURIComponent(a.pais)}`, demo)} data-accion="informes-pais">Informes de {a.pais}</Link>
          <button className="ag-btn ag-btn-primario" onClick={() => descargar(nombreArchivo, paqueteMarkdown(a))} data-accion="descargar-paquete">Descargar paquete</button>
        </div>
      </header>

      <div className="ag-tabs" role="tablist">
        {PESTANAS.map((t) => (
          <button key={t.id} role="tab" aria-selected={pestana === t.id} className={`ag-tab ${pestana === t.id ? "ag-tab-on" : ""}`} onClick={() => cambiar(t.id)} data-pestana={t.id}>{t.nombre}</button>
        ))}
      </div>

      {pestana === "resumen" && (
        <>
          <section className="ag-panel">
            <h2>KPI de {a.pais} contra la meta</h2>
            <p>Toque un indicador para ver la fórmula, la fuente y la acción del agente.</p>
            <div className="ag-kpis">
              {kpis.map((x) => <Medidor key={x.id} k={x} abierto={kpiSel === x.id} onClick={() => setKpiSel(kpiSel === x.id ? null : x.id)} />)}
            </div>
            {k && (
              <div className="ag-detalle-kpi" style={{ borderColor: COLOR_EST[estadoKpi(k)] }} data-detalle="kpi">
                <p><b>{k.nombre}:</b> {k.valor == null ? "sin dato" : fmtKpi(k, k.valor)} · meta {k.metaTxt} · {TEXTO_EST[estadoKpi(k)]} · {textoBrecha(k)}{k.enVivo ? " · dato en vivo" : ""}</p>
                <p><b>Fórmula:</b> {k.formula}</p>
                <p><b>Fuente:</b> {k.fuente}</p>
                {k.valor == null && k.pend && <p><b>Falta:</b> {k.pend}</p>}
                <p><b>Qué hace el agente:</b> {k.accion}</p>
                {k.caja && <p><b>Impacto en caja:</b> {k.caja}</p>}
              </div>
            )}
          </section>
          <div className="ag-col2">
            <section className="ag-panel">
              <h2>Movimiento en vivo</h2>
              <p>{linea.nota || "Base logística"}</p>
              {conteo ? (
                <div className="ag-totales">
                  <div className="ag-total"><span>Pedidos</span><b>{miles(conteo.pedidos)}</b></div>
                  <div className="ag-total"><span>Guías</span><b>{miles(conteo.guias)}</b></div>
                  <div className="ag-total"><span>Novedades abiertas</span><b>{miles(conteo.abiertas)}</b></div>
                  <div className="ag-total"><span>Entregas</span><b>{miles(conteo.entregas)}</b></div>
                </div>
              ) : <p className="ag-tenue">Conectando con la base logística…</p>}
              <h3>Transportadoras</h3>
              <div className="ag-trs">
                {p && p.transp.length ? p.transp.map((t) => <span key={t} className="ag-tr" style={{ ["--c" as string]: COLOR_TR[t] ?? "#22d3ee" }}>{t}</span>) : <span className="ag-tenue">Pendientes: las pasará el dueño.</span>}
              </div>
            </section>
            <section className="ag-panel">
              <h2>Operación del país</h2>
              <ul className="ag-lista">
                <li><b>Hora de corte:</b> {p?.corte}</li>
                <li><b>Anticipo:</b> {p?.anticipo}</li>
                <li><b>Mismo día:</b> {p?.mismoDia}</li>
                <li><b>Bodegas:</b> {p?.bodegas}</li>
              </ul>
              <h3>Tiempos de entrega</h3>
              <ul className="ag-lista">{a.tiempos.map(([x, y]) => <li key={x}><b>{x}:</b> {y}</li>)}</ul>
            </section>
          </div>
          {a.pendientes.length > 0 && (
            <section className="ag-panel">
              <h2>Lo que falta para dejar este agente al 100 %</h2>
              <p>Información que el dueño o la plataforma deben entregar.</p>
              <ul className="ag-lista">{a.pendientes.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
          )}
        </>
      )}

      {pestana === "reglas" && (
        <>
          <section className="ag-panel">
            <h2>Reglas propias de {a.pais}</h2>
            <p>Lo que este agente aplica además de las reglas generales.</p>
            <ul className="ag-lista">{a.reglas.map((x) => <li key={x}>{x}</li>)}</ul>
            <h3>Estructura de la dirección</h3>
            <p className="ag-tenue" style={{ fontSize: 14 }}>{ESTRUCTURA_DIRECCION[a.pais] ?? "Pendiente de definir con el dueño."}</p>
            <h3>Retiro en oficina</h3>
            <ul className="ag-lista">{a.retiro.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section className="ag-panel"><h2>Estados de validación</h2><p>Cada respuesta del agente cae en uno de estos cinco estados.</p><SeccionEstados /></section>
          <section className="ag-panel"><h2>Reglas generales</h2><p>Comunes a los 10 agentes.</p><SeccionReglasGenerales /></section>
          <section className="ag-panel"><h2>Protocolos</h2><p>Paso a paso de cada proceso.</p><SeccionProtocolos /></section>
        </>
      )}

      {pestana === "kpis" && (
        <section className="ag-panel"><h2>KPI oficiales, planilla y bono</h2><p>Las mismas metas para todos los países; el color de {a.pais} está en «Resumen y KPI».</p><SeccionKpisOficiales /></section>
      )}

      {pestana === "diccionario" && a.codigo === "CL" && <LeerNovedadChile />}
      {pestana === "diccionario" && <Diccionario agente={a} />}
      {pestana === "cobertura" && a.codigo === "CL" && <DireccionChile />}
      {pestana === "cobertura" && <Cobertura agente={a} />}

      {pestana === "documentos" && (
        <section className="ag-panel">
          <h2>Documentos anexados al agente</h2>
          <p>Los que se cargaron en Grok Bot para {a.pais} y los comunes. Ver abre el resumen, los puntos clave y el texto cuando existe.</p>
          <ListaDocumentos docs={documentosDe(a.pais)} />
        </section>
      )}

      {pestana === "vendedor" && (
        <section className="ag-panel">
          <h2>Ficha para el asistente vendedor de {a.pais}</h2>
          <p>Lo que el agente logístico le pasa al vendedor para responderle al cliente sin inventar.</p>
          <div className="ag-fila-btn">
            <BotonCopiar texto={fichaVendedor(a)} etiqueta="Copiar ficha" className="ag-btn ag-btn-primario" />
            <button className="ag-btn" onClick={() => descargar(`FICHA_VENDEDOR_${a.codigo}.md`, fichaVendedor(a))} data-accion="descargar-ficha">Descargar ficha</button>
          </div>
          <pre className="ag-pre">{fichaVendedor(a)}</pre>
        </section>
      )}

      {pestana === "grok" && (
        <>
          <section className="ag-panel">
            <h2>Instrucciones del bot {a.bot}</h2>
            <p>Pegar en la configuración del bot en Grok Bot.</p>
            <div className="ag-fila-btn"><BotonCopiar texto={a.instrucciones} etiqueta="Copiar instrucciones" className="ag-btn ag-btn-primario" /></div>
            <pre className="ag-pre">{a.instrucciones}</pre>
          </section>
          <section className="ag-panel">
            <h2>Paquete completo de conocimiento</h2>
            <p>Un solo archivo con todo: instrucciones, reglas, KPI, diccionario, protocolos, glosario, documentos y ficha del vendedor. Súbalo a la base de conocimiento del bot.</p>
            <div className="ag-fila-btn">
              <button className="ag-btn ag-btn-primario" onClick={() => descargar(nombreArchivo, paqueteMarkdown(a))} data-accion="descargar-paquete-2">Descargar paquete</button>
              <BotonCopiar texto={paqueteMarkdown(a)} etiqueta="Copiar paquete" />
            </div>
            <pre className="ag-pre">{paqueteMarkdown(a)}</pre>
          </section>
        </>
      )}
    </main>
  );
}

function Diccionario({ agente }: { agente: AgentePais }) {
  const dics = agente.diccionarios.map((id) => DICC_POR_ID[id]).filter(Boolean);
  const [sel, setSel] = useState(dics[0]?.id ?? "comunes");
  const [q, setQ] = useState("");
  const [quien, setQuien] = useState<"todas" | Quien>("todas");
  const d = dics.find((x) => x.id === sel);
  const base = d ? d.novedades : NOVEDADES_COMUNES;
  const lista = base.filter((n) => (quien === "todas" || n.quien === quien) && (!q.trim() || sinT(`${n.nombre} ${n.significa} ${n.como}`).includes(sinT(q.trim()))));
  return (
    <>
      <section className="ag-panel">
        <h2>Novedades y estados por transportadora</h2>
        <p>Qué significa cada novedad, quién la resuelve y cómo responderla.</p>
        <div className="ag-filtros">
          {dics.map((x) => (
            <button key={x.id} className={`ag-chip ${sel === x.id ? "ag-chip-on" : ""}`} onClick={() => setSel(x.id)} data-dicc={x.id}>{x.transportadora}</button>
          ))}
          <button className={`ag-chip ${sel === "comunes" ? "ag-chip-on" : ""}`} onClick={() => setSel("comunes")} data-dicc="comunes">Reglas comunes</button>
        </div>
        <div className="ag-filtros">
          <input className="ag-input" placeholder="Buscar novedad (dirección, no estaba, rehusado…)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar novedad" />
          {(["todas", "tienda", "transportadora", "plataforma"] as const).map((x) => (
            <button key={x} className={`ag-chip ${quien === x ? "ag-chip-on" : ""}`} onClick={() => setQuien(x)} data-quien={x}>
              {x === "todas" ? "Todas" : x === "tienda" ? "Resuelve la tienda" : x === "transportadora" ? "Resuelve la transportadora" : "Por la plataforma"}
            </button>
          ))}
        </div>
        {!d && dics.length === 0 && <p className="ag-aviso">{agente.pais} no tiene diccionario propio de transportadora: aplica las reglas comunes con sus transportadoras locales (regla del dueño).</p>}
        {d && (
          <div className="ag-col2" style={{ marginBottom: 12 }}>
            <div>
              <h3>Plazos de {d.transportadora}</h3>
              <ul className="ag-lista">{d.plazos.map((x) => <li key={x}>{x}</li>)}</ul>
              <p className="ag-tenue">Fuente: {d.fuente}{d.drive && <> · <a href={d.drive} target="_blank" rel="noreferrer" style={{ color: "#67e8f9" }}>abrir en Drive</a></>}</p>
            </div>
            <div>
              <h3>Estados de la guía</h3>
              <table className="ag-tabla"><tbody>{d.estados.map(([x, y]) => <tr key={x}><td><b>{x}</b></td><td>{y}</td></tr>)}</tbody></table>
            </div>
          </div>
        )}
        <p className="ag-tenue">{lista.length} de {base.length} novedades.</p>
        <TarjetasNovedades novedades={lista} />
      </section>
      {agente.reclamos && (
        <section className="ag-panel" id="reclamos">
          <h2>{agente.reclamos.titulo}</h2>
          <p>{agente.reclamos.resumen}</p>
          <div className="ag-col2">
            <div>
              <h3>Paso a paso</h3>
              <ol className="ag-lista" style={{ listStyle: "decimal", paddingLeft: 20 }}>{agente.reclamos.pasos.map((x) => <li key={x}>{x}</li>)}</ol>
              <p className="ag-tenue">{agente.reclamos.enlaces.map(([t, u], i) => <span key={u}>{i > 0 && " · "}<a href={u} target="_blank" rel="noreferrer" style={{ color: "#67e8f9" }}>{t}</a></span>)}</p>
            </div>
            <div>
              <h3>Cuándo usar cada motivo</h3>
              <table className="ag-tabla"><tbody>{agente.reclamos.motivos.map(([x, y]) => <tr key={x}><td><b>{x}</b></td><td>{y}</td></tr>)}</tbody></table>
              <h3>Ojo</h3>
              <ul className="ag-lista">{agente.reclamos.ojo.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>
        </section>
      )}
      <section className="ag-panel"><h2>Diccionario logístico</h2><p>Términos que el agente usa y debe explicar igual siempre.</p><SeccionGlosario /></section>
    </>
  );
}

type Resultado = { titulo: string; sub: string; transportadora: string; datos: [string, string][]; tono: keyof typeof COLOR_TONO };

function Cobertura({ agente }: { agente: AgentePais }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ total: number; resultados: Resultado[]; nota: string } | null>(null);
  const [cargando, setCargando] = useState(false);
  const buscar = async (texto: string) => {
    setCargando(true);
    try {
      const r = await fetch(`/api/cobertura?pais=${agente.codigo}&q=${encodeURIComponent(texto)}`);
      setRes(r.ok ? await r.json() : { total: 0, resultados: [], nota: "No se pudo consultar la base. Intente de nuevo." });
    } catch {
      setRes({ total: 0, resultados: [], nota: "No se pudo consultar la base. Revise la conexión." });
    } finally {
      setCargando(false);
    }
  };
  useEffect(() => {
    const t = window.setTimeout(() => void buscar(q.trim()), q.trim() ? 300 : 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, agente.codigo]);
  return (
    <section className="ag-panel">
      <h2>Buscador de cobertura de {agente.pais}</h2>
      <p>La misma base que usa el agente para decidir si un destino tiene cobertura, con qué transportadora y en cuánto tiempo.</p>
      <form className="ag-filtros" onSubmit={(e) => { e.preventDefault(); void buscar(q.trim()); }}>
        <input className="ag-input" placeholder="Municipio, poblado, ciudad o distrito" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar destino" />
        <button className="ag-btn ag-btn-primario" type="submit" data-accion="buscar-cobertura">Buscar</button>
      </form>
      {cargando && <p className="ag-tenue">Buscando…</p>}
      {res?.nota && <p className="ag-tenue">{res.nota}</p>}
      <div className="ag-resultados">
        {res?.resultados.map((r, i) => (
          <div key={`${r.titulo}-${r.sub}-${i}`} className="ag-resultado" style={{ ["--c" as string]: COLOR_TONO[r.tono] }}>
            <h4>{r.titulo}</h4>
            <small>{r.sub} · {r.transportadora}</small>
            <ul>{r.datos.map(([x, y]) => <li key={x}><b>{x}:</b> {y}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
