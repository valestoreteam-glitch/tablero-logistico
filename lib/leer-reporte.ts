/**
 * Lee el reporte de guías que descarga cada plataforma (Excel o CSV) y lo resume por mes.
 * Todo pasa en el navegador: el archivo no se envía a ninguna parte y de él solo quedan los totales.
 */
import { PLATAFORMAS_PAIS } from "@/lib/plataformas-pais";

export type Celda = string | number;
export type Tabla = { nombre: string; filas: Celda[][] };
export type Columnas = { estado: number; fecha: number; guia: number; pais: number };
export type Total = { despachadas: number; entregadas: number; devueltas: number };
export type Resumen = {
  /** País que dice el reporte. null = el reporte no lo trae. */
  porPais: Record<string, Record<string, Total>>;
  desde: string; hasta: string;
  guias: number; repetidas: number; anuladas: number; sinDespachar: number; sinFecha: number;
  /** Textos de estado que no se reconocieron. Cuentan como despachadas sin cerrar. */
  raros: [string, number][];
};

export const limpio = (s: unknown) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[_\-.#:]+/g, " ").replace(/\s+/g, " ").trim();

/* ------------------------------------------------------------------ abrir el archivo */

const texto = (b: Uint8Array) => {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder("utf-16le").decode(b);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder("utf-16be").decode(b);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("windows-1252").decode(b); }
};

/** Archivos de un .zip (un .xlsx lo es). Solo abre los que pide el filtro. */
async function descomprimir(b: Uint8Array, quiero: (n: string) => boolean) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let fin = b.length - 22;
  while (fin >= 0 && v.getUint32(fin, true) !== 0x06054b50) fin--;
  if (fin < 0) throw new Error("dañado");
  const r = new Map<string, string>();
  let p = v.getUint32(fin + 16, true);
  for (let i = v.getUint16(fin + 10, true); i > 0; i--) {
    const metodo = v.getUint16(p + 10, true), largo = v.getUint32(p + 20, true), n = v.getUint16(p + 28, true);
    const nombre = new TextDecoder().decode(b.subarray(p + 46, p + 46 + n)), local = v.getUint32(p + 42, true);
    if (quiero(nombre)) {
      const ini = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
      const datos = b.slice(ini, ini + largo);
      const flujo = metodo === 0 ? new Response(datos) : new Response(new Blob([datos]).stream().pipeThrough(new DecompressionStream("deflate-raw")));
      r.set(nombre, await flujo.text());
    }
    p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return r;
}

const nodos = (n: Document | Element, t: string) => Array.from(n.getElementsByTagNameNS("*", t));
const columna = (ref: string) => { let c = 0; for (const l of ref) { if (l < "A" || l > "Z") break; c = c * 26 + l.charCodeAt(0) - 64; } return c - 1; };

async function xlsx(b: Uint8Array): Promise<Tabla[]> {
  const zip = await descomprimir(b, (n) => /^xl\/(workbook|sharedStrings|_rels\/workbook\.xml|worksheets\/[^/]+)\.(xml|rels)$/.test(n));
  const abrir = (t: string) => new DOMParser().parseFromString(t, "application/xml");
  const sinFurigana = (e: Element) => nodos(e, "t").filter((t) => t.parentElement?.localName !== "rPh").map((t) => t.textContent ?? "").join("");
  const textos = zip.has("xl/sharedStrings.xml") ? nodos(abrir(zip.get("xl/sharedStrings.xml")!), "si").map(sinFurigana) : [];
  const libro = abrir(zip.get("xl/workbook.xml") ?? "<x/>");
  const rutas = new Map(nodos(abrir(zip.get("xl/_rels/workbook.xml.rels") ?? "<x/>"), "Relationship").map((r) => [r.getAttribute("Id"), r.getAttribute("Target") ?? ""]));
  return nodos(libro, "sheet").flatMap((h) => {
    const id = Array.from(h.attributes).find((a) => a.localName === "id")?.value ?? "";
    const xml = zip.get((rutas.get(id) ?? "").replace(/^\/?(xl\/)?/, "xl/"));
    if (!xml) return [];
    const filas = nodos(abrir(xml), "row").map((f) => {
      const fila: Celda[] = [];
      let i = -1;
      for (const c of nodos(f, "c")) {
        const ref = c.getAttribute("r");
        i = ref ? columna(ref) : i + 1;
        const tipo = c.getAttribute("t"), v = nodos(c, "v")[0]?.textContent ?? "";
        fila[i] = tipo === "s" ? textos[Number(v)] ?? "" : tipo === "inlineStr" ? sinFurigana(c) : tipo === "str" || tipo === "d" || v === "" || Number.isNaN(Number(v)) ? v : Number(v);
      }
      return Array.from(fila, (x) => x ?? "");
    });
    return [{ nombre: h.getAttribute("name") ?? "", filas }];
  });
}

export function csv(t: string): Celda[][] {
  const linea = t.replace(/^\ufeff/, "").replace(/^sep=.\r?\n/i, "");
  const muestra = linea.slice(0, 4000);
  const sep = [";", "\t", ",", "|"].map((s) => [s, muestra.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const filas: string[][] = [[]];
  let campo = "", dentro = false;
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i];
    if (dentro) { if (c !== '"') campo += c; else if (linea[i + 1] === '"') { campo += '"'; i++; } else dentro = false; }
    else if (c === '"' && !campo) dentro = true;
    else if (c === sep) { filas[filas.length - 1].push(campo); campo = ""; }
    else if (c === "\n") { filas[filas.length - 1].push(campo.replace(/\r$/, "")); campo = ""; filas.push([]); }
    else campo += c;
  }
  filas[filas.length - 1].push(campo);
  return filas.filter((f) => f.some((x) => x.trim()));
}

export async function abrirReporte(f: File): Promise<Tabla[]> {
  if (f.size > 40 * 1024 * 1024) throw new Error("El archivo pesa más de 40 MB. Descargue el reporte por meses.");
  const b = new Uint8Array(await f.arrayBuffer());
  if (b[0] === 0x50 && b[1] === 0x4b) {
    try { return await xlsx(b); } catch { throw new Error("No se pudo abrir el Excel. Descárguelo otra vez de la plataforma."); }
  }
  if (b[0] === 0xd0 && b[1] === 0xcf) throw new Error("Es un Excel antiguo (.xls) o con contraseña. Ábralo, guárdelo como .xlsx y súbalo otra vez.");
  if (b[0] === 0x25 && b[1] === 0x50) throw new Error("Es un PDF. Descargue el reporte en Excel o CSV.");
  const t = texto(b);
  // Varias plataformas descargan una tabla web con nombre de Excel.
  if (/^\s*<|<table/i.test(t.slice(0, 2000))) {
    return Array.from(new DOMParser().parseFromString(t, "text/html").querySelectorAll("table")).map((x, i) => ({ nombre: `Tabla ${i + 1}`, filas: Array.from(x.rows, (r) => Array.from(r.cells, (c) => (c.textContent ?? "").trim())) }));
  }
  return [{ nombre: f.name, filas: csv(t) }];
}

/* ------------------------------------------------------------------ entender las columnas */

export type Fin = "entregada" | "devuelta" | "abierta" | "anulada" | "sin_despachar" | "raro";

export function estadoDe(valor: Celda, plataforma: string): Fin {
  const s = limpio(valor);
  if (!s) return "raro";
  if (/cancel|anulad|rechazad|eliminad/.test(s)) return "anulada";
  if (/devol|devuel|retorn|return|\brts\b/.test(s)) return "devuelta";
  if (/\bno (fue )?entreg|not delivered|undelivered/.test(s)) return plataforma === "drop" ? "devuelta" : "abierta";
  if (/entregad[oa]s? (a|al) (la )?(transportadora|courier|bodega|operador|oficina|punto)|entregad[oa]s? en bodega|(por|para|sin|intento de|proceso de|ruta) entreg/.test(s)) return "abierta";
  if (/entregad|entrega (digitalizada|exitosa|efectiva)|^delivered|completad|^completed/.test(s)) return "entregada";
  if (/pendiente|por confirmar|borrador|^nuev[oa]|^recibido$|^confirmad[oa]$|^pending|^creado$/.test(s)) return "sin_despachar";
  if (/novedad|incidenc|incident|issue|fall|reprogram|ausente|no contesta|errad|rehus|transit|reparto|ruta|camino|despach|recog|recolec|bodega|oficina|distribu|admiti|generad|guia|centro|proceso|preparad|alist|enviad|shipped|shipment|digitaliz|recib|viaj|sucursal|mercancia|telemercadeo|solucion|indemniz|siniestr|archivad|origen|destino|almacenad|programad/.test(s)) return "abierta";
  return "raro";
}

// De la más clara a la más general. La primera que tenga estados de verdad es la que se usa.
const ESTADO = ["estado global guia inicial", "estado guia inicial", "estatus", "estado de la guia", "estado guia", "estado del envio", "estado de envio", "estado envio", "estado transportadora", "estado de la transportadora", "estado en drop", "estado de la orden", "estado del pedido", "estado de orden", "estado de pedido", "estado orden", "estado pedido", "order status", "orderstatus", "shipping status", "status", "estado actual", "estado"];
const FECHA = ["fecha de creacion", "fecha creacion", "fecha creado", "creado", "fecha de la orden", "fecha de orden", "fecha orden", "fecha del pedido", "fecha de pedido", "fecha pedido", "fecha guia", "fecha de guia", "createdat", "created at", "fecha", "fecha de envio", "fecha envio", "date"];
const GUIA = ["prefijo id guia", "numero guia", "numero de guia", "n guia", "no guia", "nro guia", "nro de guia", "guia transportadora", "carriertrackingcode", "tracking number", "tracking", "numero de seguimiento", "guia", "id guia", "orden de drop", "numero de orden", "id orden", "id de la orden", "id pedido", "idorder", "orden", "id"];
const PAIS = ["pais destinatario", "pais destino", "pais de destino", "pais"];

const donde = (enc: string[], nombres: string[]) => { for (const n of nombres) { const i = enc.indexOf(n); if (i >= 0) return i; } return -1; };

/** Busca la fila de encabezados y las columnas. null = no las reconoce y hay que preguntar. */
export function reconocer(t: Tabla, plataforma: string): { fila: number; col: Columnas } | null {
  for (let f = 0; f < Math.min(20, t.filas.length); f++) {
    const enc = t.filas[f].map((x) => limpio(String(x).replace(/\(.*?\)/g, "")));
    const fecha = donde(enc, FECHA);
    if (fecha < 0) continue;
    for (const n of ESTADO) {
      const estado = enc.indexOf(n);
      if (estado < 0) continue;
      // «Estado» puede ser el departamento (Zulia, Jalisco): se confirma mirando los valores.
      const v = t.filas.slice(f + 1, f + 301).map((x) => x[estado]).filter((x) => x !== "" && x != null);
      if (!v.length || v.filter((x) => estadoDe(x, plataforma) !== "raro").length < v.length * 0.5) continue;
      return { fila: f, col: { estado, fecha, guia: donde(enc, GUIA), pais: donde(enc, PAIS) } };
    }
  }
  return null;
}

/** Fila que más parece de encabezados, para preguntar cuando no se reconocen. */
export const filaEncabezado = (t: Tabla) => {
  let mejor = 0, max = 0;
  t.filas.slice(0, 20).forEach((f, i) => { const n = f.filter((x) => typeof x === "string" && x.trim()).length; if (n > max) { max = n; mejor = i; } });
  return mejor;
};

/** De qué plataforma es, si el archivo lo dice. */
export function plataformaDe(t: Tabla, nombre: string): string | null {
  const s = t.filas.slice(0, 20).flat().map(limpio).join(" ") + " " + limpio(nombre);
  if (/efficommerce|estado global guia/.test(s)) return "effi";
  if (/\bdropi\b/.test(s)) return "dropi";
  if (/\bmastershop\b/.test(s)) return "mastershop";
  if (/\bdropanas\b/.test(s)) return "dropanas";
  if (/\bdrp \d+|\bboxful\b/.test(s)) return "drop";
  return null;
}

const dos = (n: number) => String(n).padStart(2, "0");
/** Día en formato 2027-01-31. `mesPrimero`: el archivo escribe mes/día/año. */
function diaDe(v: Celda, mesPrimero: boolean): string | null {
  if (typeof v === "number") return v > 20000 && v < 80000 ? new Date(Math.round((Math.floor(v) - 25569) * 864e5)).toISOString().slice(0, 10) : null;
  const s = v.trim();
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s);
  let a: number, me: number, d: number;
  if (m) [a, me, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  else {
    m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?!\d)/.exec(s);
    if (!m) return /^\d{5}(\.\d+)?$/.test(s) ? diaDe(Number(s), mesPrimero) : null;
    [d, me, a] = mesPrimero ? [Number(m[2]), Number(m[1]), Number(m[3])] : [Number(m[1]), Number(m[2]), Number(m[3])];
    if (a < 100) a += 2000;
  }
  return me >= 1 && me <= 12 && d >= 1 && d <= 31 && a > 2010 && a < 2100 ? `${a}-${dos(me)}-${dos(d)}` : null;
}

const PAISES = new Map(Object.keys(PLATAFORMAS_PAIS).map((p) => [limpio(p), p]));

export function resumir(t: Tabla, fila: number, col: Columnas, plataforma: string): Resumen {
  const r: Resumen = { porPais: {}, desde: "", hasta: "", guias: 0, repetidas: 0, anuladas: 0, sinDespachar: 0, sinFecha: 0, raros: [] };
  const cuerpo = t.filas.slice(fila + 1);
  const mesPrimero = cuerpo.some((f) => { const m = /^(\d{1,2})[-/.](\d{1,2})[-/.]\d/.exec(String(f[col.fecha] ?? "")); return !!m && Number(m[2]) > 12; });
  const raros = new Map<string, number>(), vistas = new Set<string>();
  for (const f of cuerpo) {
    const estado = f[col.estado] ?? "", guia = col.guia >= 0 ? String(f[col.guia] ?? "").trim() : "";
    if (estado === "" && !guia) continue;
    // Un pedido con varios productos sale en varias filas: la guía se cuenta una sola vez.
    if (guia) { if (vistas.has(guia)) { r.repetidas++; continue; } vistas.add(guia); }
    const fin = estadoDe(estado, plataforma);
    if (fin === "anulada") { r.anuladas++; continue; }
    if (fin === "sin_despachar") { r.sinDespachar++; continue; }
    const dia = diaDe(f[col.fecha] ?? "", mesPrimero);
    if (!dia) { r.sinFecha++; continue; }
    if (fin === "raro") { const k = String(estado).trim() || "(vacío)"; raros.set(k, (raros.get(k) ?? 0) + 1); }
    const pais = col.pais >= 0 ? PAISES.get(limpio(f[col.pais])) ?? "" : "";
    const x = ((r.porPais[pais] ??= {})[dia.slice(0, 7)] ??= { despachadas: 0, entregadas: 0, devueltas: 0 });
    x.despachadas++; r.guias++;
    if (fin === "entregada") x.entregadas++;
    if (fin === "devuelta") x.devueltas++;
    if (!r.desde || dia < r.desde) r.desde = dia;
    if (dia > r.hasta) r.hasta = dia;
  }
  r.raros = [...raros].sort((a, b) => b[1] - a[1]);
  return r;
}
