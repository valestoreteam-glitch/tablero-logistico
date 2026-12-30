"use client";

import { Bandera } from "@/components/Bandera";
import { useMemo, useState } from "react";
import { PanelEffi } from "@/components/effi/PanelEffi";
import { CostosPais } from "@/components/pais/costos-pais";
import { DireccionPais, type Respuesta } from "@/components/pais/direccion-pais";
import { EffiPais } from "@/components/pais/effi-pais";
import { PropuestaLogistica } from "@/components/propuesta/PropuestaLogistica";
import { NovedadPais } from "@/components/pais/novedad-pais";
import oficinasJson from "@/data/oficinas.json";
import { BODEGAS_CO, bodegasDe, CIUDADES_CO, COBERTURA_CO, COLUMNAS_CO, fueraDeBase, leerDireccionCO, recaudanEffi, SOLO_EFFI_CO, type CiudadCO } from "@/lib/colombia";
import { DICCIONARIOS_CO } from "@/lib/diccionarios-co";
import { DICCIONARIOS_EFFI_CO } from "@/lib/diccionarios-effi";
import { f1 } from "@/lib/formato";
import { limpio } from "@/lib/leer-direccion";
import { NOVEDADES_COMUNES } from "@/lib/novedades-comunes";
import { COL, colorDeTasa, paisPorNombre, textoAccion, textoRuteo, type Est } from "@/lib/paises";

type Oficina = { transportadora: string; nombre: string; direccion: string; ciudad: string; departamento: string; retira: string; semana: string; sabado: string };
const OFICINAS = oficinasJson as Oficina[];
const TRANSPORTADORAS = paisPorNombre("Colombia")?.transp ?? COLUMNAS_CO;
const DICCIONARIOS = [...DICCIONARIOS_CO, ...DICCIONARIOS_EFFI_CO];
const PAGO: Record<string, Est> = { "COD NORMAL": "verde", "ULTIMA MILLA - COD OK": "verde", "COBRAR FLETE ANTICIPADO": "amarillo", "PREPAGO OBLIGATORIO": "rojo" };
const PAGO_TXT: Record<string, string> = {
  "COD NORMAL": "Forma de pago: contra entrega normal.", "ULTIMA MILLA - COD OK": "Forma de pago: contra entrega permitida, con última milla.",
  "COBRAR FLETE ANTICIPADO": "Forma de pago: cobrar el flete antes de despachar; el producto se paga al recibir.", "PREPAGO OBLIGATORIO": "Forma de pago: el cliente paga todo antes. No se envía contra entrega.",
};

const titulo = (s: string) => s.toLowerCase().replace(/(^|[\s(])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());
const porEffi = (c: CiudadCO, t: string) => c.effi.filter((x) => x.nombre === t).map((x) => `Por Effi: ${x.texto[0].toLowerCase()}${x.texto.slice(1)}`);

/** Forma de pago de un municipio que solo llega por Effi. */
function pagoEffi(c: CiudadCO): { color: Est; texto: string } {
  const r = recaudanEffi(c);
  return r.length ? { color: "verde", texto: `Cobertura por Effi. Contra entrega con ${r.join(", ")}.` } : { color: "amarillo", texto: "Cobertura por Effi, sin contra entrega confirmada: pida el pago anticipado o confirme antes con Effi." };
}

const tarjetasUnmerco = (c: CiudadCO) => bodegasDe(c).map((b) => ({
  nombre: `Unmerco, bodega ${titulo(b.bodega)}`, color: "verde" as const, titular: "1 a 2 días hábiles",
  lineas: ["Solo productos de Unmerco: van por Mastershop con Swayp", ...b.corte.split(" | "), ...b.poblados.filter((p) => p.nota && limpio(p.nombre) === limpio(c.nombre)).map((p) => `Cubre: ${p.nota}`)],
}));

function responder(c: CiudadCO): Respuesta {
  const con = COLUMNAS_CO.map((nombre, i) => ({ nombre, v: c.dev[i] })).filter((x): x is { nombre: string; v: number } => x.v !== null).sort((a, b) => a.v - b.v);
  const sin = COLUMNAS_CO.filter((_, i) => c.dev[i] === null);
  const nombres = [c.nombre, ...(c.alias ?? [])].map(limpio);
  const oficinas = OFICINAS.filter((o) => nombres.includes(limpio(o.ciudad)) && (!c.deps.length || limpio(c.nombre) === "bogota" || !o.departamento || c.deps.some((d) => limpio(d).includes(limpio(o.departamento)))));
  return {
    hay: true,
    avisos: c.soloEffi ? [pagoEffi(c)] : c.accion ? [{ color: PAGO[c.accion] ?? "pendiente", texto: PAGO_TXT[c.accion] ?? textoAccion(c.accion) }] : [],
    tarjetas: [
      ...tarjetasUnmerco(c),
      ...con.map((x, i) => ({ nombre: x.nombre, color: colorDeTasa(x.v), titular: `${f1(x.v)} % de devolución`, lineas: [...(i === 0 ? ["La que menos devuelve en esta ciudad"] : []), ...porEffi(c, x.nombre)] })),
      ...c.effi.filter((x) => !con.some((y) => y.nombre === x.nombre)).map((x) => ({ nombre: x.nombre, color: "pendiente" as const, titular: "Sin % de devolución", lineas: porEffi(c, x.nombre) })),
    ],
    nota: c.soloEffi ? "Este municipio no está en el semáforo: la cobertura sale de la matriz de Effi del 25 de marzo de 2026." : `${con.length ? "Primero la que menos devuelve en esa ciudad." : "La ciudad está en la base, pero sin % de devolución por transportadora."} Ruteo vigente: ${textoRuteo(c.ruteo)}.${con.length && sin.length ? ` Sin dato de devolución aquí: ${sin.join(", ")}.` : ""}${oficinas.length ? " Para retirar en oficina se cobra antes el anticipo de $10.000." : ""}${c.effi.length ? " Lo que dice «Por Effi» sale de su matriz del 25 de marzo de 2026." : ""}`,
    oficinas: oficinas.map((o) => ({ nombre: `${o.transportadora}, ${o.nombre}`, texto: [o.direccion, o.semana && `Lunes a viernes: ${o.semana}`, o.sabado && `Sábado: ${o.sabado}`, o.retira && `Retiro: ${o.retira.toLowerCase()}`].filter(Boolean).join(". ") })),
  };
}

const COSTOS: [string, string][] = [
  ["Flete", "el normal de cada envío (flete de ida)"],
  ["Devolución", "no tiene cobro extra: solo se paga el flete de ida"],
  ["Recaudo", "4 %, lo cobra la transportadora. Mastershop no cobra"],
  ["Retiro", "llega entre 20 minutos y 1 hora después de solicitarlo, si la cuenta es de Bancolombia"],
  ["Si vende con Effi, el retiro es aparte", "$4.400 a un banco de un país donde opera Effi; $154.000 a un país donde no opera. De lunes a sábado. También puede pagar por Payoneer y PayPal"],
];

const BARRIO = { re: /\b(barrio|brr|urb|urbanizacion|conjunto|sector|vereda|br)\b/, txt: "el barrio" };

const GRUPOS: { k: Est; n: string }[] = [{ k: "verde", n: "Hasta 23 % de devolución" }, { k: "amarillo", n: "De 24 % a 28 %" }, { k: "rojo", n: "29 % o más" }, { k: "pendiente", n: "Sin dato" }];

function Semaforo() {
  const [tr, setTr] = useState("Todas");
  const [busca, setBusca] = useState("");
  const [sel, setSel] = useState<CiudadCO | null>(null);
  const i = COLUMNAS_CO.indexOf(tr);
  const tasa = (c: CiudadCO) => (i < 0 ? c.tasa : c.dev[i]);
  const lista = useMemo(() => COBERTURA_CO.filter((c) => limpio(`${c.nombre} ${c.deps.join(" ")}`).includes(limpio(busca))), [busca]);
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>Semáforo de ciudades</h2>
      <p className="nota">{COBERTURA_CO.length.toLocaleString("es-CO")} destinos, por % de devolución. {SOLO_EFFI_CO.length} de ellos llegan solo por Effi y no tienen ese dato.</p>
      <div className="fila-controles">
        <input aria-label="Buscar ciudad o departamento" placeholder="Buscar ciudad o departamento" value={busca} onChange={(e) => { setBusca(e.target.value); setSel(null); }} style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(34,211,238,.45)", background: "#06122a", color: "inherit", font: "inherit", fontSize: 16, width: "min(100%, 320px)" }} />
      </div>
      <div className="fila-controles">{["Todas", ...COLUMNAS_CO].map((t) => <button key={t} className={`chip ${t === tr ? "activo" : ""}`} aria-pressed={t === tr} onClick={() => setTr(t)}>{t}</button>)}</div>
      <p className="nota" style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px" }}>{GRUPOS.map((g) => <span key={g.k}><b style={{ color: COL[g.k] }}>●</b> {g.n}: {lista.filter((c) => colorDeTasa(tasa(c)) === g.k).length}</span>)}</p>
      {sel && (
        <div className="caja" style={{ cursor: "default", margin: "10px 0" }} aria-live="polite">
          <div style={{ fontWeight: 800, fontSize: 17 }}>{sel.nombre}{sel.deps.length ? ` · ${sel.deps.join(" o ")}` : ""}</div>
          <div>{sel.soloEffi ? pagoEffi(sel).texto : `${textoAccion(sel.accion)}. Ruteo: ${textoRuteo(sel.ruteo)}.`}</div>
          {bodegasDe(sel).map((b) => <div key={b.bodega}><b>Bodega de Unmerco:</b> {titulo(b.bodega)}</div>)}
          {!sel.soloEffi && COLUMNAS_CO.map((t, k) => <div key={t}><b>{t}:</b> {sel.dev[k] === null ? "sin dato" : `${f1(sel.dev[k] ?? 0)} %`}</div>)}
          {sel.effi.length > 0 && <p className="nota" style={{ marginTop: 8 }}>Por Effi (matriz del 25 de marzo de 2026)</p>}
          {sel.effi.map((x) => <div key={`e${x.nombre}`}><b>{x.nombre}:</b> {x.texto}</div>)}
        </div>
      )}
      <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", maxHeight: 460, overflowY: "auto", padding: 4 }}>
        {lista.slice(0, 240).map((c, k) => { const v = tasa(c); return <button key={k} className="baldosa" style={{ background: COL[colorDeTasa(v)], outline: sel === c ? "2px solid white" : "none" }} onClick={() => setSel(c)}>{c.nombre}<b>{v === null ? "sin dato" : `${f1(v)} %`}</b></button>; })}
      </div>
      {lista.length > 240 && <p className="nota">Se muestran las primeras 240. Use el buscador para ver las demás.</p>}
      {!lista.length && <p>No hay una ciudad con ese nombre en la base.</p>}
    </div>
  );
}

/** Cobertura total: base propia, matriz de Effi y bodegas de Unmerco. */
function CoberturaTotal() {
  const conBodega = CIUDADES_CO.filter((c) => bodegasDe(c).length).length;
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>Cobertura total de Colombia</h2>
      <div className="rejilla">
        {[[COBERTURA_CO.length, "destinos con cobertura"], [CIUDADES_CO.length, "en la base propia, con semáforo"], [SOLO_EFFI_CO.length, "que llegan solo por Effi"], [BODEGAS_CO.length, `bodegas de Unmerco, en ${conBodega} ciudades y poblados de la base`]].map(([v, t]) => (
          <div key={t} className="caja" style={{ cursor: "default" }}><div style={{ fontWeight: 800, fontSize: 24 }}>{v.toLocaleString("es-CO")}</div><div className="nota">{t}</div></div>
        ))}
      </div>
      <details style={{ marginTop: 10 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>Las {BODEGAS_CO.length} bodegas de Unmerco: qué cubren y hora de corte</summary>
        <div style={{ maxHeight: 420, overflowY: "auto", marginTop: 6 }}>
          {BODEGAS_CO.map((b) => <p key={b.bodega} style={{ margin: "8px 0", fontSize: 14 }}><b>{titulo(b.bodega)}, {b.departamento}.</b> {b.poblados.map((p) => p.nombre).join(", ")}.<br /><span className="nota">{b.corte}</span></p>)}
        </div>
      </details>
    </div>
  );
}

/** Página de Colombia. Cada país va en su propia página, independiente de los demás. */
export function Colombia() {
  return (
    <main className="tablero">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · MASTERSHOP Y EFFI</div>
          <h1><Bandera pais="Colombia" /> Colombia</h1>
          <p className="ayuda">{TRANSPORTADORAS.join(", ")}. Moneda: pesos colombianos (COP).</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>
      <div style={{ marginTop: 12 }}>
        <DireccionPais id="direccion-colombia" lugarTxt="ciudad" ejemplo="Cra 45 # 12-30, apto 302, barrio Laureles, Medellín, Antioquia" leer={leerDireccionCO} responder={responder} fuera={fueraDeBase} sector={BARRIO} />
      </div>
      <PropuestaLogistica pais="colombia" />
      <PanelEffi pais="colombia" />
      <NovedadPais id="novedad-colombia" ejemplo="Coordinadora: cliente no se encuentra, no cancela el recaudo" transportadoras={TRANSPORTADORAS} diccionarios={DICCIONARIOS} comunes={NOVEDADES_COMUNES} />
      <CostosPais titulo="Costos en Colombia con Mastershop" costos={COSTOS} />
      <EffiPais pais="Colombia" />
      <CoberturaTotal />
      <Semaforo />
    </main>
  );
}
