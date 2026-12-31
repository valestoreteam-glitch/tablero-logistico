// Cobertura por municipio y poblado: qué transportadora llega, si entrega a domicilio o en punto de encuentro, cuánto tarda y qué días visita.
// Sirve para los países cuya base viene por poblado; cada uno pasa sus datos.
import type { Respuesta, Tarjeta } from "@/components/pais/direccion-pais";
import { crearLector, limpio, type LecturaLugar, type Lugar, type Territorio } from "@/lib/leer-direccion";

/** [poblado, tipo de entrega, tiempo, días, punto de encuentro, zona roja, condición] */
type Fila = [string, number, number, number, string?, string?, string?];
/** Tipos de entrega: 0 a domicilio, 1 punto de encuentro, 2 sin cobertura, 3 por confirmar, 4 en prueba, 5 solo retiro en agencia. */
const TITULO = ["Entrega a domicilio", "Solo punto de encuentro", "No llega", "Por confirmar", "Cobertura en prueba", "Retiro en agencia"];
const CORTO = ["a domicilio", "punto de encuentro", "no llega", "por confirmar", "en prueba", "retiro en agencia"];
export type LugarCob = Lugar & { filas: Fila[][]; agencias?: [string, string][] };
export type DatosCob = { transportadoras: string[]; tiempos: string[]; dias: string[]; lugares: LugarCob[] };
type Json = { transportadoras: string[]; tiempos: string[]; dias: string[]; lugares: unknown };
export const cargar = (j: Json): DatosCob => ({ ...j, lugares: (j.lugares as [string, string, string[], Fila[][], [string, string][]?][]).map(([nombre, dep, alias, filas, agencias]) => ({ nombre, deps: [dep], alias, filas, agencias })) });

const TIPO = /^(?:aldea|colonia|col|caserio|canton|barrio|residenciales|residencial|condominio|lotificacion|parcelamiento|finca|sector|comunidad|asentamiento) (?=\S)/;
const TIPO_ZONA = /^(?:(?:aldea|colonia|col|caserio|canton|barrio|residencial(?:es)?|sector|comunidad|comuna|parroquia|recinto|rcto|cdla|ciudadela|coop|cooperativa|urb|urbanizacion) )+(?=\S{3})/;
const claves = new Map<string, string[]>();
/** Formas de reconocer un poblado dentro de una dirección. "Zonas: 1,2,3" vale por cada zona. */
function formas(pob: string): string[] {
  let v = claves.get(pob);
  if (!v) {
    const n = limpio(pob), corto = n.replace(TIPO, "");
    v = /^zonas? \d+( \d+)+$/.test(n) ? n.split(" ").slice(1).map((x) => `zona ${x}`) : corto.length > 3 && !/^\d/.test(corto) ? [corto, ...(/^(?:la|el|las|los) \S{6}/.test(corto) ? [corto.replace(/^\S+ /, "")] : [])] : n ? [n] : [];
    claves.set(pob, v);
  }
  return v;
}
const limpiaZona = (t: string) => ` ${limpio(t).replace(/\b(?:zona|zna|zn|z) ?0?(\d+)\b/g, "zona $1")} `;

const mejor = (fs: Fila[], t: string, l: Lugar) => {
  const propio = [l.nombre, ...(l.alias ?? [])].map(limpio);
  // El nombre del municipio y del departamento no cuentan como poblado.
  for (const n of [...propio, ...l.deps.map(limpio)].sort((a, b) => b.length - a.length)) t = t.replaceAll(` ${n} `, " | ");
  let largo = 0, r: Fila[] = [];
  for (const f of fs) for (const c of formas(f[0])) {
    if (propio.includes(c) || !t.includes(` ${c} `) || c.length < largo) continue;
    if (c.length > largo) { largo = c.length; r = []; }
    r.push(f);
  }
  return r;
};

export type TextosCob = {
  nota: string;
  /** Condición propia de una transportadora, que se muestra siempre en su tarjeta. */
  fijas?: Record<string, string>;
  /** Cómo se llaman los lugares de la lista: "Lugares", "Distritos". */
  listaTxt?: string;
};

/** Los mismos lugares, solo con esas transportadoras. */
const conEsas = (d: DatosCob, nombres: string[], l: LugarCob): LugarCob => ({ ...l, filas: nombres.map((n) => l.filas[d.transportadoras.indexOf(n)] ?? []) });
/** La base de un país vista desde una plataforma: solo las transportadoras con las que trabaja. */
export function deUnLado(d: DatosCob, nombres: string[], textos: TextosCob) {
  const todos: DatosCob = { ...d, transportadoras: nombres, lugares: d.lugares.map((l) => conEsas(d, nombres, l)) };
  const responder = crearRespuesta(todos, textos);
  return { transportadoras: nombres, datos: { ...todos, lugares: todos.lugares.filter((l) => l.filas.some((f) => f.length)) }, responder: (l: LugarCob, texto: string) => responder(conEsas(d, nombres, l), texto) };
}

export function crearRespuesta(d: DatosCob, { nota, fijas = {}, listaTxt = "Lugares" }: TextosCob) {
  const linea = (f: Fila) => [CORTO[f[1]], f[1] !== 2 && d.tiempos[f[2]], f[1] !== 2 && d.dias[f[3]]].filter(Boolean).join(", ");
  return (l: LugarCob, texto: string): Respuesta => {
    const t = limpiaZona(texto);
    const propio = [l.nombre, ...(l.alias ?? [])].map(limpio);
    const avisosRojos: string[] = [];
    let ubicado = false;
    const tarjetas: (Tarjeta & { orden: number })[] = [];
    d.transportadoras.forEach((nombre, k) => {
      const fs = l.filas[k];
      if (!fs?.length) return;
      const rojas = new Set<string>();
      for (const f of fs) for (const z of (f[5] ?? "").split(",")) { const c = limpio(z.replace(/\(.*?\)/g, "").split(/\s[-–]\s/)[0]).replace(TIPO_ZONA, ""); if (c.length > 3 && t.includes(` ${c} `)) rojas.add(z.trim()); }
      if (rojas.size) avisosRojos.push(`${nombre} marca zona roja en ${[...rojas].join(", ")}: ofrezca un punto de encuentro o retiro en agencia.`);
      const v = mejor(fs, t, l);
      if (v.length) ubicado = true;
      const f0 = v[0] ?? fs.filter((x) => propio.includes(limpio(x[0]))).sort((a, b) => a[1] - b[1])[0] ?? fs.find((x) => !x[0]) ?? null;
      // Todos los lugares con el mismo dato: no hace falta saber cuál es.
      const igual = !f0 && fs.every((x) => x.slice(1).join() === fs[0].slice(1).join()) && fs[0][1] === 0 ? fs[0] : null;
      const f = f0 ?? igual;
      // La base a veces repite un lugar con datos opuestos: se avisa en vez de escoger uno.
      const choca = v.some((x) => x[1] === 2) && v.some((x) => x[1] !== 2);
      const pe = fs.filter((x) => x[1] === 1).length, no = fs.filter((x) => x[1] === 2).length;
      const generico = fs.every((x) => !x[0]);
      const tipo = rojas.size && f?.[1] === 0 ? -1 : choca ? 3 : f ? f[1] : no === fs.length ? 2 : -2;
      const lineas: string[] = [];
      if (v.length) lineas.push(`Lugar en la base: ${/^Zonas/.test(v[0][0]) ? formas(v[0][0]).find((c) => t.includes(` ${c} `))?.replace("zona", "Zona") : v[0][0]}`);
      else if (!generico && f0?.[0]) lineas.push(`Dato de ${f[0]}`);
      if (choca) lineas.push("La base trae ese lugar con y sin cobertura: confirme con la transportadora");
      if (f && tipo !== 2) {
        if (d.tiempos[f[2]]) lineas.push(`Tarda ${d.tiempos[f[2]]}`);
        if (d.dias[f[3]]) lineas.push(`Visita: ${d.dias[f[3]]}`);
        if (f[4]) lineas.push(`Se entrega en: ${f[4]}`);
        const zonas = f[5] ? f[5].split(",") : [];
        if (zonas.length) lineas.push(zonas.length > 12 ? `Zona roja: ${zonas.length} sectores en la lista. Escriba el barrio en la dirección para revisarlo` : `Zona roja: ${zonas.join(", ")}`);
        if (f[6]) lineas.push(f[6]);
      }
      if (generico && d.lugares.some((x) => x.filas.some((y) => y.some((z) => z[0]))) && !f?.[6]) lineas.push("La base no trae el detalle por lugar");
      if (tipo === -2) lineas.push(fs.length < 4 ? `La base trae: ${fs.map((x) => x[0].replace(/[.:]/g, "").replace(/,/g, ", ")).join("; ")}` : `La base trae ${fs.length} lugares y la dirección no nombra ninguno`);
      if (!v.length && !generico) {
        if (no && tipo !== 2) lineas.push(`No llega a ${no} de ${fs.length} lugares de la base`);
        if (pe) lineas.push(`${pe} de ${fs.length} lugares son solo punto de encuentro`);
      }
      if (fijas[nombre]) lineas.push(fijas[nombre]);
      const parcial = !v.length && !generico && (pe > 0 || no > 0);
      const titular = tipo === -1 ? "Zona roja: confirme antes" : tipo === -2 ? (no || pe ? "Llega a parte del municipio" : "A domicilio: confirme el lugar") : tipo === 0 && parcial ? "A domicilio en la cabecera" : TITULO[tipo];
      tarjetas.push({ nombre, lineas, titular, color: tipo === 2 ? "rojo" : tipo === 0 && !parcial ? "verde" : "amarillo", orden: tipo === 2 ? 9 : tipo === 0 ? (parcial ? 1 : 0) : 2 });
    });
    tarjetas.sort((a, b) => a.orden - b.orden);
    const hay = tarjetas.some((x) => x.orden < 9);
    const pobs = new Map<string, string[]>();
    d.transportadoras.forEach((nombre, k) => l.filas[k]?.forEach((f) => { if (f[0]) pobs.set(f[0], [...(pobs.get(f[0]) ?? []), `${nombre}: ${linea(f)}${f[4] || f[6] ? ` (${[f[4], f[6]].filter(Boolean).join(". ")})` : ""}`]); }));
    const lista = [...pobs].sort((a, b) => a[0].localeCompare(b[0], "es", { numeric: true })).map(([nombre, v]) => ({ nombre, texto: `${v.join(". ")}.` }));
    const avisos: Respuesta["avisos"] = avisosRojos.map((texto) => ({ color: "rojo", texto }));
    if (hay && !ubicado && lista.length > 1) avisos.push({ color: "amarillo", texto: "La dirección no nombra un lugar de la base: se muestra el dato general. Confirme el lugar en la lista de abajo." });
    if (!hay && tarjetas.length && ubicado) avisos.push({ color: "rojo", texto: `Ninguna transportadora llega a ese lugar. Ofrezca otra dirección${l.agencias?.length ? " o retiro en una agencia de abajo" : ""}.` });
    const sin = d.transportadoras.filter((_, k) => !l.filas[k]?.length);
    return { hay, avisos, tarjetas, nota: `${nota}${sin.length ? ` No aparecen aquí: ${sin.join(", ")}.` : ""}`, oficinas: lista, listaTxt: `${listaTxt} de ${l.nombre} en la base: ${lista.length}`, agencias: l.agencias?.map(([nombre, x]) => ({ nombre, texto: x })) };
  };
}

/** Municipios donde la base tiene un poblado que la dirección nombra. Para cuando el cliente no escribió el municipio. */
export function porPoblado(d: DatosCob, texto: string): { lugares: LugarCob[]; nombre: string } {
  const t = limpiaZona(texto);
  let largo = 5, nombre = "", lugares: LugarCob[] = [];
  for (const l of d.lugares) for (const f of l.filas.flat()) for (const c of formas(f[0])) {
    if (c.length < largo || /^zona \d+$/.test(c) || !t.includes(` ${c} `)) continue;
    if (c.length > largo) { largo = c.length; lugares = []; nombre = f[0]; }
    nombre ||= f[0];
    if (!lugares.includes(l)) lugares.push(l);
  }
  return { lugares, nombre };
}

/** "Bolívar y Sucre, Loja": si la dirección termina en una ciudad y el lector tomó el nombre de una calle, manda la ciudad. */
export function ciudadAlFinal(d: DatosCob, leer: (texto: string) => LecturaLugar<LugarCob>) {
  return (texto: string): LecturaLugar<LugarCob> => {
    const l = leer(texto), partes = texto.split(/[,;\n]/).map(limpio).filter(Boolean), fin = partes.at(-1);
    const llama = (x: LugarCob, n?: string) => [x.nombre, ...(x.alias ?? [])].some((y) => limpio(y) === n);
    if (!l.lugar || partes.length < 2 || llama(l.lugar, fin) || partes.some((p) => llama(l.lugar as LugarCob, p))) return l;
    const ciudad = d.lugares.find((x) => llama(x, fin) && x.deps.some((y) => limpio(y) === fin));
    if (!ciudad) return l;
    return { ...l, lugar: ciudad, otros: [l.lugar, ...l.otros.filter((x) => x !== ciudad)].slice(0, 5), dudoso: true, aviso: `${l.lugar.nombre} también es un lugar de ${l.lugar.deps[0]}. Confirme la ciudad con el cliente.` };
  };
}

/** Lector de direcciones de un país: si no aparece el municipio, lo sugiere por el poblado que nombra la dirección. */
export function crearLectura(d: DatosCob, t: Omit<Territorio<LugarCob>, "lugares"> & { /** Avisar cuando el nombre también es de un poblado de otro municipio (los "San Rafael" de Costa Rica). */ repetidos?: boolean }) {
  const leer = crearLector<LugarCob>({ ...t, lugares: d.lugares });
  return (texto: string): LecturaLugar<LugarCob> => {
    const l = leer(texto);
    if (t.repetidos && l.lugar && !l.dudoso && !limpio(texto).includes(limpio(l.lugar.deps[0]))) {
      const p = porPoblado(d, texto), otros = p.lugares.filter((x) => x !== l.lugar);
      if (otros.length && limpio(p.nombre) === limpio(l.lugar.nombre)) return { ...l, otros: otros.slice(0, 6), dudoso: true, aviso: `Hay más de un lugar con ese nombre. Confirme el ${t.division === "provincia" ? "cantón y la provincia" : t.division} con el cliente.` };
    }
    if (l.lugar && !l.aviso.startsWith("Ese nombre")) return l;
    const p = porPoblado(d, texto);
    if (!p.lugares.length) return l;
    const v = [...new Set([...p.lugares, ...(l.lugar ? [l.lugar, ...l.otros] : [])])];
    return { ...l, lugar: v[0], otros: v.slice(1, 6), dudoso: true, aviso: `La dirección nombra ${p.nombre}, que en la base está en ${p.lugares.length === 1 ? p.lugares[0].nombre : "más de un lugar"}. Confirme con el cliente.` };
  };
}
