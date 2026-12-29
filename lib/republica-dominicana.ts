// República Dominicana: ciudades de Gintracom por Effi, zonas de alto riesgo y agencias, y lectura de la dirección del cliente.
import datos from "@/data/republica-dominicana.json";
import sectores from "@/data/sectores-rd.json";
import { cargar, crearLectura, crearRespuesta, type LugarCob } from "@/lib/cobertura-lugares";
import { limpio, type LecturaLugar } from "@/lib/leer-direccion";

export const DATOS_RD = cargar(datos);

const leer = crearLectura(DATOS_RD, {
  pais: "República Dominicana", division: "provincia", telefono: /(?:\+?\s*1[\s-]*)?\(?\b8[024]9\)?[\s-]?\d{3}[\s-]?\d{4}\b/g,
  divisiones: [["d n", "Distrito Nacional"], ["dn", "Distrito Nacional"], ["el seybo", "El Seibo"], ["montecristi", "Monte Cristi"], ["rep dom", ""], ["rd", ""]].filter((x): x is [string, string] => !!x[1]),
});

/** Sectores conocidos (Naco, Los Mina, Villa Mella): solo sirven para saber en qué ciudad queda la dirección. */
const SECTORES = Object.entries(sectores as Record<string, string[]>).flatMap(([ciudad, v]) => {
  const lugar = DATOS_RD.lugares.find((l) => l.nombre === ciudad);
  return lugar ? v.map((nombre) => ({ nombre, clave: ` ${limpio(nombre).replace(/^(?:ensanche|ens|urbanizacion|urb|barrio|residencial) (?=\S{4})/, "")} `, lugar })) : [];
}).sort((a, b) => b.clave.length - a.clave.length);

/** Cómo saber que la dirección ya trae el sector: la palabra, o el nombre de un sector o zona conocida. */
export const SECTOR_RD = new RegExp(`\\b(?:sector|barrio|ens|ensanche|urb|urbanizacion|residencial|res|reparto|villa|los|las|la|el|km|kilometro|batey|paraje|plaza|${[...new Set([...SECTORES.map((x) => x.clave.trim()), ...DATOS_RD.lugares.flatMap((l) => l.filas.flat().flatMap((f) => (f[5] ?? "").split(",").map(limpio)))])].filter((x) => x.length > 3).join("|")})\\b`);

export function leerDireccionRD(texto: string): LecturaLugar<LugarCob> {
  const l = leer(texto.replace(/\b(?:rep(?:[uú]blica|\.)?\s*dom(?:inicana|\.)?|r\.\s?d\.?|rd)(?=\s*(?:$|[,.;\n]))/gi, " "));
  const general = l.lugar?.nombre === "Santo Domingo" && !l.dudoso;
  if (l.lugar && !general && !l.aviso.startsWith("Ese nombre") && !l.aviso.startsWith("El nombre parece")) return l;
  const t = ` ${limpio(texto)} `, s = SECTORES.find((x) => t.includes(x.clave));
  if (!s || s.lugar === l.lugar || (general && s.lugar.deps[0] !== "Santo Domingo")) return l;
  // "Los Mina, Santo Domingo": la gente llama así a todo el Gran Santo Domingo.
  const otros = [l.lugar, ...l.otros].filter((x): x is LugarCob => !!x && x !== s.lugar);
  return { ...l, lugar: s.lugar, otros, dudoso: true, aviso: `La dirección nombra ${s.nombre}, que queda en ${s.lugar.nombre}. Confirme con el cliente.` };
}

export const responderRD = crearRespuesta(DATOS_RD, { nota: "Ciudades de Gintracom por Effi, lista del 27 de enero de 2026. La cobertura es del perímetro urbano: si la dirección queda en las afueras, puede que no llegue y toque acordar un punto de encuentro. Un municipio que no está en la lista de Gintracom sale como «No llega»." });
