"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import "@/components/agentes/agentes.css";
import type { Documento } from "@/lib/agentes/documentos";
import { estadoKpi, fmtKpi, type Kpi } from "@/lib/kpis";
import type { Est } from "@/lib/paises";

export const COLOR_EST: Record<Est, string> = { verde: "#34d399", amarillo: "#fbbf24", rojo: "#fb7185", pendiente: "#64748b" };
export const TEXTO_EST: Record<Est, string> = { verde: "Cumple", amarillo: "En alerta", rojo: "Fuera de meta", pendiente: "Pendiente de datos" };

export function useDemo(): boolean {
  const [demo, setDemo] = useState(false);
  useEffect(() => setDemo(new URLSearchParams(window.location.search).get("demo") === "1"), []);
  return demo;
}

export function enlace(href: string, demo: boolean): string {
  if (!demo) return href;
  return href.includes("?") ? `${href}&demo=1` : `${href}?demo=1`;
}

const SECCIONES = [
  { href: "/", nombre: "Sala de control" },
  { href: "/agentes", nombre: "Agentes por país" },
  { href: "/informes", nombre: "Informes" },
  { href: "/ciudad", nombre: "Ciudad logística" },
];

export function Navegacion() {
  const ruta = usePathname();
  const demo = useDemo();
  return (
    <nav className="ag-nav" aria-label="Secciones del tablero">
      <span className="ag-marca">VALESTORETEAM</span>
      <div className="ag-nav-links">
        {SECCIONES.map((s) => {
          const activo = s.href === "/" ? ruta === "/" : ruta.startsWith(s.href);
          return (
            // Enlace normal (carga completa): al salir de la sala el globo 3D se desmonta limpio.
            <a key={s.href} href={enlace(s.href, demo)} className={activo ? "ag-nav-on" : ""} data-nav={s.nombre} aria-current={activo ? "page" : undefined}>
              {s.nombre}
            </a>
          );
        })}
      </div>
      {demo && <span className="ag-demo">Modo demostración</span>}
    </nav>
  );
}

export function descargar(nombre: string, texto: string) {
  const blob = new Blob([texto], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function BotonCopiar({ texto, etiqueta = "Copiar", className = "ag-btn" }: { texto: string; etiqueta?: string; className?: string }) {
  const [hecho, setHecho] = useState<"" | "ok" | "error">("");
  return (
    <button
      className={className}
      data-accion="copiar"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto);
          setHecho("ok");
        } catch {
          const area = document.createElement("textarea");
          area.value = texto;
          document.body.appendChild(area);
          area.select();
          const ok = document.execCommand("copy");
          area.remove();
          setHecho(ok ? "ok" : "error");
        }
        window.setTimeout(() => setHecho(""), 1800);
      }}
    >
      {hecho === "ok" ? "Copiado ✓" : hecho === "error" ? "No se pudo copiar" : etiqueta}
    </button>
  );
}

export function Medidor({ k, onClick, abierto }: { k: Kpi; onClick?: () => void; abierto?: boolean }) {
  const est = estadoKpi(k);
  return (
    <button className={`ag-kpi ${abierto ? "ag-kpi-on" : ""}`} style={{ ["--c" as string]: COLOR_EST[est] }} onClick={onClick} data-kpi={k.id}>
      <span className="ag-kpi-nombre">{k.icono} {k.nombre}</span>
      <b>{k.valor == null ? "—" : fmtKpi(k, k.valor)}</b>
      <span className="ag-kpi-meta">Meta {k.metaTxt}</span>
      <span className="ag-kpi-est">{TEXTO_EST[est]}</span>
    </button>
  );
}

export function VisorDocumento({ doc, onCerrar }: { doc: Documento; onCerrar: () => void }) {
  const [texto, setTexto] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onCerrar]);
  useEffect(() => {
    if (!doc.texto) return;
    setCargando(true);
    fetch(`/api/documento?id=${encodeURIComponent(doc.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setTexto(j?.texto ?? null))
      .catch(() => setTexto(null))
      .finally(() => setCargando(false));
  }, [doc]);
  return (
    <div className="ag-modal-fondo" role="dialog" aria-modal="true" aria-label={doc.titulo} onClick={onCerrar}>
      <article className="ag-modal" onClick={(e) => e.stopPropagation()}>
        <header>
          <div>
            <p className="ag-ojo">{doc.grupo} · {doc.tipo}</p>
            <h3>{doc.titulo}</h3>
          </div>
          <button className="ag-btn ag-btn-x" onClick={onCerrar} aria-label="Cerrar" data-accion="cerrar">✕</button>
        </header>
        <p>{doc.resumen}</p>
        {doc.aviso && <p className="ag-aviso">⚠️ {doc.aviso}</p>}
        <h4>Lo que el agente debe saber</h4>
        <ul>{doc.claves.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="ag-tenue">
          Ámbito: {doc.paises === "todos" ? "todos los países" : doc.paises.join(", ")}.
          {doc.archivo ? ` Archivo original en la carpeta del proyecto: bots-grok/fuentes/${doc.archivo}.` : ""}
        </p>
        <div className="ag-fila-btn">
          {doc.drive && <a className="ag-btn ag-btn-primario" href={doc.drive} target="_blank" rel="noreferrer" data-accion="drive">Abrir en Google Drive</a>}
          {texto && <BotonCopiar texto={texto} etiqueta="Copiar texto completo" />}
          {texto && <button className="ag-btn" onClick={() => descargar(`${doc.id}.md`, `# ${doc.titulo}\n\n${texto}`)} data-accion="descargar-texto">Descargar texto</button>}
        </div>
        {doc.texto && (
          <section className="ag-texto">
            <h4>Texto del documento</h4>
            {cargando ? <p>Cargando el texto…</p> : texto ? <pre>{texto}</pre> : <p>No se pudo cargar el texto.</p>}
          </section>
        )}
      </article>
    </div>
  );
}

export function ListaDocumentos({ docs, filtroGrupo = true }: { docs: Documento[]; filtroGrupo?: boolean }) {
  const [abierto, setAbierto] = useState<Documento | null>(null);
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState("Todos");
  const grupos = ["Todos", ...Array.from(new Set(docs.map((d) => d.grupo)))];
  const q = busca.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const lista = docs.filter((d) => (grupo === "Todos" || d.grupo === grupo) && (!q || `${d.titulo} ${d.resumen} ${d.claves.join(" ")}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(q)));
  return (
    <div>
      <div className="ag-filtros">
        <input className="ag-input" placeholder="Buscar documento…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar documento" />
        {filtroGrupo && grupos.map((g) => (
          <button key={g} className={`ag-chip ${grupo === g ? "ag-chip-on" : ""}`} onClick={() => setGrupo(g)} data-grupo={g}>{g}</button>
        ))}
      </div>
      <p className="ag-tenue">{lista.length} de {docs.length} documentos.</p>
      <div className="ag-docs">
        {lista.map((d) => (
          <article key={d.id} className="ag-doc">
            <span className={`ag-tipo ag-tipo-${d.tipo.replace(/\s/g, "")}`}>{d.tipo}</span>
            <h4>{d.titulo}</h4>
            <p>{d.resumen}</p>
            {d.aviso && <p className="ag-aviso">⚠️ Contiene datos internos</p>}
            <div className="ag-fila-btn">
              <button className="ag-btn ag-btn-primario" onClick={() => setAbierto(d)} data-doc={d.id}>Ver</button>
              {d.drive && <a className="ag-btn" href={d.drive} target="_blank" rel="noreferrer">Drive</a>}
            </div>
          </article>
        ))}
      </div>
      {abierto && <VisorDocumento doc={abierto} onCerrar={() => setAbierto(null)} />}
    </div>
  );
}
