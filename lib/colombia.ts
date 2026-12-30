// Colombia: ciudades del semáforo, % de devolución por transportadora, forma de pago y oficinas.
import bodegas from "@/data/bodegas-co.json";
import datos from "@/data/colombia.json";
import effi from "@/data/effi-colombia.json";
import { crearLector, limpio, type LecturaLugar, type Lugar } from "@/lib/leer-direccion";

export type CiudadCO = Lugar & { tasa: number | null; accion: string | null; ruteo: string | null; dev: (number | null)[]; /** Lo que dice la matriz de Effi, por transportadora. */ effi: Effi; /** No está en la base propia: llega Effi. */ soloEffi?: boolean };
export type Effi = { nombre: string; texto: string }[];
const leerEffi = (v: number[]): Effi => effi.transportadoras.map((nombre, i) => ({ nombre, texto: effi.textos[v[i]] })).filter((x) => x.texto);
export const COLUMNAS_CO = datos.columnas;

// Otras formas de escribir la misma ciudad.
const ALIAS: Record<string, string[]> = {
  bogota: ["bogota dc", "bogota d c", "santafe de bogota", "suba", "kennedy", "bosa", "engativa", "usaquen", "fontibon"], cartagena: ["cartagena de indias"], cali: ["santiago de cali"], pasto: ["san juan de pasto"],
  cucuta: ["san jose de cucuta"], buga: ["guadalajara de buga"], mompox: ["mompos"], "santafe de antioquia": ["santa fe de antioquia"], retiro: ["el retiro"], espinal: ["el espinal"], socorro: ["el socorro"],
  tolu: ["santiago de tolu"], codazzi: ["agustin codazzi"], "don matias": ["donmatias"], "el colegio mesitas": ["el colegio", "mesitas del colegio"], ubate: ["villa de san diego de ubate"], lorica: ["santa cruz de lorica"],
  tumaco: ["san andres de tumaco"], "puerto inirida": ["inirida"], "la hormiga": ["valle del guamuez"], "casabe yondo": ["yondo"], "la dorada": ["dorada"], "villa de leyva": ["villa de leiva"], leguizamo: ["puerto leguizamo"],
  chivolo: ["chibolo"], vistahermosa: ["vista hermosa"], "san jose de isnos": ["isnos"], "anserma nuevo": ["ansermanuevo"], "darien calima": ["calima", "calima darien", "darien"], pital: ["el pital"], barranquilla: ["b quilla"],
  medellin: ["medallo"], ibague: ["ibage"], "montecristo bolivar": ["montecristo"], "san juan de rio seco": ["san juan de rioseco"], uribe: ["la uribe"], "bahia solano mutis": ["bahia solano"], since: ["san luis de since"],
};

export const CIUDADES_CO: CiudadCO[] = (datos.ciudades as [string, string[], number | null, string | null, string | null, (number | null)[]][])
  .map(([nombre, deps, tasa, accion, ruteo, dev], i) => ({ nombre, deps, tasa, accion, ruteo, dev, alias: ALIAS[limpio(nombre)], effi: leerEffi(effi.ciudades[i]) }));

/** Municipios que no están en la base propia. Se dan por cubiertos los que trae la matriz de Effi (decisión del dueño, 29 de diciembre de 2026). */
const FUERA: CiudadCO[] = (datos.fuera as [string, string][]).map(([nombre, d], i) => ({ nombre, deps: [d], tasa: null, accion: null, ruteo: null, dev: datos.columnas.map(() => null), effi: leerEffi(effi.fuera[i]), soloEffi: true }));
export const SOLO_EFFI_CO = FUERA.filter((c) => c.effi.length);
/** Todos los destinos con cobertura: la base propia y los que solo llegan por Effi. */
export const COBERTURA_CO = [...CIUDADES_CO, ...SOLO_EFFI_CO];

export type BodegaCO = (typeof bodegas)[number];
export const BODEGAS_CO = bodegas;
const clave = (s: string) => limpio(s).replace(/ islas$/, "");
/** Bodegas de Unmerco que cubren esa ciudad. El departamento evita confundir nombres repetidos (La Paz, Florencia, Candelaria). */
export const bodegasDe = (c: CiudadCO): BodegaCO[] => {
  const nombres = [c.nombre, ...(c.alias ?? [])].map(clave);
  return BODEGAS_CO.filter((b) => (!c.deps.length || c.deps.includes(b.departamento)) && b.poblados.some((p) => nombres.includes(clave(p.nombre))));
};
/** Trae alguna transportadora de Effi que recauda en ese municipio. */
export const recaudanEffi = (c: CiudadCO) => c.effi.filter((x) => x.texto.startsWith("Con contra entrega")).map((x) => x.nombre);

const leerBase = crearLector<CiudadCO>({
  pais: "Colombia", division: "departamento", lugares: CIUDADES_CO, telefono: /(?:\+?\s*57[\s-]*)?\b3\d{2}[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}\b/g,
  divisiones: [["valle", "Valle del Cauca"], ["guajira", "La Guajira"], ["n de santander", "Norte de Santander"], ["norte santander", "Norte de Santander"], ["cundi", "Cundinamarca"], ["sur de bolivar", "Bolívar"], ["dc", "Cundinamarca"], ["d c", "Cundinamarca"], ["bogota dc", "Cundinamarca"], ["amazonas", "Amazonas"], ["san andres islas", "San Andrés y Providencia"]],
});
const leerFuera = crearLector<CiudadCO>({ pais: "Colombia", division: "departamento", telefono: /\b3\d{9}\b/g, divisiones: [["valle", "Valle del Cauca"]], lugares: FUERA });

/** Primero la base propia. Si no reconoce la ciudad con claridad, los municipios a los que solo llega Effi. */
export function leerDireccionCO(texto: string): LecturaLugar<CiudadCO> {
  const l = leerBase(texto);
  // "Paya, Boyacá": hay un municipio Boyacá, pero ahí Boyacá es el departamento.
  const esDep = !!l.lugar && l.lugar.deps.some((d) => limpio(d) === limpio(l.lugar!.nombre));
  if (l.lugar && !l.dudoso && !esDep) return l;
  const f = leerFuera(texto);
  return f.lugar?.effi.length && !f.dudoso ? f : l;
}

/** Municipio de Colombia al que no llega nadie, si la dirección lo nombra con claridad. */
export function fueraDeBase(texto: string): string | null {
  const l = leerFuera(texto);
  return l.lugar && !l.dudoso && !l.lugar.effi.length ? `${l.lugar.nombre} (${l.lugar.deps[0]})` : null;
}
