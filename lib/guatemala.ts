// Guatemala: municipios y poblados por transportadora, y lectura de la dirección del cliente.
import datos from "@/data/guatemala.json";
import { cargar, deUnLado, porPoblado, type LugarCob } from "@/lib/cobertura-lugares";
import { crearLector, limpio, type LecturaLugar } from "@/lib/leer-direccion";

export const DATOS_GT = cargar(datos);
const CAPITAL = DATOS_GT.lugares[0];

const leer = crearLector<LugarCob>({
  pais: "Guatemala", division: "departamento", lugares: DATOS_GT.lugares, telefono: /(?:\+?\s*502[\s-]*)?\b\d{4}[\s-]?\d{4}\b/g,
  divisiones: [["quiche", "Quiché"], ["el quiche", "Quiché"], ["el peten", "Petén"], ["reu", "Retalhuleu"], ["xela", "Quetzaltenango"], ["huehue", "Huehuetenango"], ["suchi", "Suchitepéquez"]],
});

/** "Guatemala" es el país, el departamento y la capital: solo es la capital si la dirección no nombra otro municipio. */
export function leerDireccionGT(texto: string): LecturaLugar<LugarCob> {
  const sinPais = leer(texto.replace(/[\s,.-]+guatemala[\s.]*$/i, ""));
  if (sinPais.lugar && !sinPais.dudoso) return sinPais;
  const conPais = leer(texto), l = conPais.lugar && !conPais.dudoso ? conPais : sinPais.lugar ? sinPais : conPais;
  const t = limpio(texto), dice = /\b(guatemala|guate|capital)\b/.test(t);
  const conZona = /\b(zona|zna|zn|z) ?\d+\b/.test(t);
  if (l.lugar && !l.dudoso && (l.lugar !== CAPITAL || conZona)) return l;
  const malEscrito = l.aviso.startsWith("El nombre parece");
  if (dice && conZona && (!l.lugar || l.aviso.startsWith("Ese nombre"))) return { ...l, lugar: CAPITAL, otros: l.lugar ? [l.lugar, ...l.otros].slice(0, 4) : [], dudoso: false, aviso: "" };
  if (l.lugar && l.lugar !== CAPITAL && !malEscrito && !l.aviso.startsWith("Ese nombre")) return l;
  const p = malEscrito ? { lugares: [], nombre: "" } : porPoblado(DATOS_GT, texto);
  const v = [...new Set([...p.lugares, ...(l.lugar ? [l.lugar, ...l.otros] : []), ...(dice ? [CAPITAL] : [])])];
  if (!v.length) return l;
  return { ...l, lugar: v[0], otros: v.slice(1, 6), dudoso: true, aviso: p.lugares.length ? `La dirección no trae el municipio, pero nombra ${p.nombre}. Confirme el municipio con el cliente.` : l.aviso || "La dirección solo dice Guatemala. Confirme el municipio o la zona con el cliente." };
}

const CAEX = "Cargo Expreso (CAEX)";
export const EFFI_GT = deUnLado(DATOS_GT, [CAEX], { nota: "Con Effi sale por Cargo Expreso. Las agencias son de su lista." });
export const DROP_GT = deUnLado(DATOS_GT, ["Forza", CAEX], { nota: "Primero la que entrega a domicilio. El flete es de Q35 con cualquiera de las dos, sin importar la distancia. Las agencias son de Cargo Expreso." });
