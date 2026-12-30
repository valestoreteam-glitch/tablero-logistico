// Colombia: ciudades del semáforo, % de devolución por transportadora, forma de pago y oficinas.
import datos from "@/data/colombia.json";
import effi from "@/data/effi-colombia.json";
import { crearLector, limpio, type Lugar } from "@/lib/leer-direccion";

export type CiudadCO = Lugar & { tasa: number | null; accion: string | null; ruteo: string | null; dev: (number | null)[]; /** Lo que dice la matriz de Effi, por transportadora. */ effi: Effi };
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

/** Municipios que existen y no están en la base: destino sin cobertura. */
const FUERA = datos.fuera as [string, string][];

export const leerDireccionCO = crearLector<CiudadCO>({
  pais: "Colombia", division: "departamento", lugares: CIUDADES_CO, telefono: /(?:\+?\s*57[\s-]*)?\b3\d{2}[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}\b/g,
  divisiones: [["valle", "Valle del Cauca"], ["guajira", "La Guajira"], ["n de santander", "Norte de Santander"], ["norte santander", "Norte de Santander"], ["cundi", "Cundinamarca"], ["sur de bolivar", "Bolívar"], ["dc", "Cundinamarca"], ["d c", "Cundinamarca"], ["bogota dc", "Cundinamarca"], ["amazonas", "Amazonas"], ["san andres islas", "San Andrés y Providencia"]],
});
const leerFuera = crearLector({ pais: "Colombia", division: "departamento", telefono: /\b3\d{9}\b/g, divisiones: [["valle", "Valle del Cauca"]], lugares: FUERA.map(([nombre, d]) => ({ nombre, deps: [d] })) });

/** Municipio de Colombia que no está en la base, si la dirección lo nombra con claridad. */
export function fueraDeBase(texto: string): string | null {
  const l = leerFuera(texto);
  return l.lugar && !l.dudoso ? `${l.lugar.nombre} (${l.lugar.deps[0]})` : null;
}

/** Lo que dice la matriz de Effi de un municipio que no está en la base propia. */
export function effiFuera(texto: string): string | null {
  const l = leerFuera(texto), i = l.lugar ? FUERA.findIndex(([n, d]) => n === l.lugar?.nombre && d === l.lugar.deps[0]) : -1;
  const v = i < 0 ? [] : leerEffi(effi.fuera[i]);
  return v.length ? `La matriz de Effi (25 de marzo de 2026) sí lo trae. Confirme antes de despachar. ${v.map((x) => `${x.nombre}: ${x.texto[0].toLowerCase()}${x.texto.slice(1)}`).join(". ")}.` : null;
}
