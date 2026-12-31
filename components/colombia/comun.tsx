"use client";

import { useMemo, useState } from "react";
import oficinasJson from "@/data/oficinas.json";
import { leerDireccionCO, type CiudadCO } from "@/lib/colombia";
import { limpio, type LecturaLugar } from "@/lib/leer-direccion";
import { COL, type Est } from "@/lib/paises";

type Oficina = { transportadora: string; nombre: string; direccion: string; ciudad: string; departamento: string; retira: string; semana: string; sabado: string };
const OFICINAS = oficinasJson as Oficina[];

export const EJEMPLO_CO = "Cra 45 # 12-30, apto 302, barrio Laureles, Medellín, Antioquia";
export const BARRIO = { re: /\b(barrio|brr|urb|urbanizacion|conjunto|sector|vereda|br)\b/, txt: "el barrio" };
export const ANTICIPO = " Para retirar en oficina se cobra antes el anticipo de $10.000.";

/** Regla de VALESTORETEAM para cobrar en cada ciudad. */
export const PAGO: Record<string, { color: Est; corto: string; texto: string }> = {
  "COD NORMAL": { color: "verde", corto: "contra entrega", texto: "Forma de pago: contra entrega normal." },
  "ULTIMA MILLA - COD OK": { color: "verde", corto: "contra entrega", texto: "Forma de pago: contra entrega permitida, con última milla." },
  "COBRAR FLETE ANTICIPADO": { color: "amarillo", corto: "flete antes", texto: "Forma de pago: cobrar el flete antes de despachar; el producto se paga al recibir." },
  "PREPAGO OBLIGATORIO": { color: "rojo", corto: "pago antes", texto: "Forma de pago: el cliente paga todo antes. No se envía contra entrega." },
};
export const pagoDe = (c: CiudadCO) => PAGO[c.accion ?? ""] ?? { color: "pendiente" as const, corto: "sin dato", texto: "Sin forma de pago definida en el archivo." };

export const titulo = (s: string) => s.toLowerCase().replace(/(^|[\s(])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());

/** Oficinas de esas transportadoras en la ciudad. */
export function oficinasDe(c: CiudadCO, transportadoras: string[]) {
  const nombres = [c.nombre, ...(c.alias ?? [])].map(limpio);
  return OFICINAS.filter((o) => transportadoras.includes(o.transportadora) && nombres.includes(limpio(o.ciudad)) && (!c.deps.length || limpio(c.nombre) === "bogota" || !o.departamento || c.deps.some((d) => limpio(d).includes(limpio(o.departamento)))))
    .map((o) => ({ nombre: `${o.transportadora}, ${o.nombre}`, texto: [o.direccion, o.semana && `Lunes a viernes: ${o.semana}`, o.sabado && `Sábado: ${o.sabado}`, o.retira && `Retiro: ${o.retira.toLowerCase()}`].filter(Boolean).join(". ") }));
}

/** Lector sin los municipios que solo están en la matriz de Effi. */
export function leerBaseCO(texto: string): LecturaLugar<CiudadCO> {
  const l = leerDireccionCO(texto);
  return l.lugar?.soloEffi ? { ...l, lugar: null, otros: [], dudoso: false } : l;
}

/** Lo que todavía no se tiene de esta plataforma y de dónde se saca. */
export function Falta({ con, datos }: { con: string; datos: [string, string][] }) {
  return (
    <div className="panel" style={{ marginTop: 12, borderColor: COL.amarillo }}>
      <h2>Lo que falta de {con}</h2>
      <div className="rejilla" style={{ marginTop: 10 }}>
        {datos.map(([n, v]) => <div key={n} className="caja" style={{ cursor: "default" }}><div style={{ fontWeight: 800 }}>{n}</div><div className="nota" style={{ marginTop: 6 }}><b>Cómo se consigue:</b> {v}</div></div>)}
      </div>
    </div>
  );
}

const CAMPO = { padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(34,211,238,.45)", background: "#06122a", color: "inherit", font: "inherit", fontSize: 16, width: "min(100%, 320px)" } as const;

/** Todas las ciudades de una plataforma, en baldosas de color. */
export function Ciudades({ titulo: t, nota, lista: todas, filtros, grupos, ver, detalle }: {
  titulo: string; nota: string; lista: CiudadCO[]; filtros: string[]; grupos: { k: Est; n: string }[];
  ver: (c: CiudadCO, filtro: string) => { color: Est; texto: string };
  detalle: (c: CiudadCO) => string[];
}) {
  const [filtro, setFiltro] = useState("Todas");
  const [busca, setBusca] = useState("");
  const [sel, setSel] = useState<CiudadCO | null>(null);
  const lista = useMemo(() => todas.filter((c) => limpio(`${c.nombre} ${c.deps.join(" ")}`).includes(limpio(busca))), [todas, busca]);
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>{t}</h2>
      <p className="nota">{nota}</p>
      <div className="fila-controles"><input aria-label="Buscar ciudad o departamento" placeholder="Buscar ciudad o departamento" value={busca} onChange={(e) => { setBusca(e.target.value); setSel(null); }} style={CAMPO} /></div>
      {filtros.length > 0 && <div className="fila-controles">{["Todas", ...filtros].map((x) => <button key={x} className={`chip ${x === filtro ? "activo" : ""}`} aria-pressed={x === filtro} onClick={() => setFiltro(x)}>{x}</button>)}</div>}
      <p className="nota" style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px" }}>{grupos.map((g) => <span key={g.k}><b style={{ color: COL[g.k] }}>●</b> {g.n}: {lista.filter((c) => ver(c, filtro).color === g.k).length}</span>)}</p>
      {sel && (
        <div className="caja" style={{ cursor: "default", margin: "10px 0" }} aria-live="polite">
          <div style={{ fontWeight: 800, fontSize: 17 }}>{sel.nombre}{sel.deps.length ? ` · ${sel.deps.join(" o ")}` : ""}</div>
          {detalle(sel).map((x) => <div key={x}>{x}</div>)}
        </div>
      )}
      <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", maxHeight: 460, overflowY: "auto", padding: 4 }}>
        {lista.slice(0, 240).map((c, k) => { const v = ver(c, filtro); return <button key={k} className="baldosa" style={{ background: COL[v.color], outline: sel === c ? "2px solid white" : "none" }} onClick={() => setSel(c)}>{c.nombre}<b>{v.texto}</b></button>; })}
      </div>
      {lista.length > 240 && <p className="nota">Se muestran las primeras 240. Use el buscador para ver las demás.</p>}
      {!lista.length && <p>No hay una ciudad con ese nombre en la lista.</p>}
    </div>
  );
}
