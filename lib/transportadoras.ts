import { nombreTransportadora, type Bolsa } from "@/lib/medir";
import { PAISES } from "@/lib/paises";

/** Cómo se pinta el camión de cada transportadora. */
export type Transportadora = {
  nombre: string;
  /** Archivo en public/transportadoras. Sin logo, el camión lleva el nombre escrito. */
  logo?: string;
  /** Color de la caja. En blanco, el logo se mezcla con la pintura. */
  caja: string;
  /** Color de la cabina y de los detalles. */
  marca: string;
  /** Parte del archivo que ocupa el logo (x, y, ancho, alto, de 0 a 1). */
  corte?: [number, number, number, number];
};

const BLANCO = "#ffffff";

const FICHA: Record<string, Omit<Transportadora, "nombre">> = {
  Envía: { logo: "envia", caja: BLANCO, marca: "#d5091f", corte: [0.15, 0.27, 0.72, 0.46] },
  Interrapidísimo: { logo: "interrapidisimo", caja: "#05060c", marca: "#f26a1b" },
  Coordinadora: { logo: "coordinadora", caja: BLANCO, marca: "#0f64ad", corte: [0.15, 0.26, 0.7, 0.48] },
  Domina: { logo: "domina", caja: BLANCO, marca: "#2b3ff0", corte: [0.07, 0.36, 0.87, 0.28] },
  Servientrega: { logo: "servientrega", caja: BLANCO, marca: "#1f9d4d", corte: [0.15, 0.24, 0.7, 0.52] },
  "Servientrega (Ecuador)": { logo: "servientrega", caja: BLANCO, marca: "#1f9d4d", corte: [0.15, 0.24, 0.7, 0.52] },
  Swayp: { logo: "swayp", caja: "#e6b30c", marca: "#e6b30c" },
  "Cargo Expreso (CAEX)": { logo: "cargo-expreso", caja: BLANCO, marca: "#123c66", corte: [0.08, 0.25, 0.84, 0.46] },
  Moovin: { logo: "moovin", caja: "#0d3a4c", marca: "#0d3a4c" },
  "Red Logistic": { logo: "red-logistic", caja: BLANCO, marca: "#c4182b", corte: [0.08, 0.3, 0.84, 0.4] },
  Gintracom: { logo: "gintracom", caja: BLANCO, marca: "#c8201f", corte: [0.05, 0.37, 0.9, 0.26] },
  Laarcourier: { logo: "laarcourier", caja: BLANCO, marca: "#f2d400", corte: [0.03, 0.37, 0.94, 0.25] },
  Urbano: { logo: "urbano", caja: "#ed1b24", marca: "#ed1b24" },
  Veloces: { logo: "veloces", caja: BLANCO, marca: "#ff0a78" },
  "Blue Express": { logo: "blue-express", caja: BLANCO, marca: "#0a35a8" },
  Starken: { logo: "starken", caja: "#009238", marca: "#009238", corte: [0.05, 0.1, 0.9, 0.8] },
  Wiilog: { logo: "wiilog", caja: BLANCO, marca: "#111827" },
  PedidosYa: { logo: "pedidosya", caja: "#ea044e", marca: "#ea044e" },
  CargoMac: { logo: "cargomac", caja: BLANCO, marca: "#f28c1e" },
  CargoTrans: { logo: "cargotrans", caja: BLANCO, marca: "#1b1a4b" },
};

/** Países cuya lista de despacho no está en PAISES con el nombre de cada transportadora. */
const LISTA: Record<string, string[]> = {
  // Presentación de Drop Nicaragua: «Nuestros aliados logísticos».
  Nicaragua: ["Moovin", "PedidosYa", "CargoMac", "CargoTrans"],
  // DroPanas reparte con estas cinco.
  Venezuela: ["Pídelo", "Punto", "Tealca", "ZOOM", "MRW"],
  // Con Effi: las tres primeras. Con Dropi se suman Urbano y Veloces.
  Ecuador: ["Gintracom", "Servientrega (Ecuador)", "Laarcourier", "Urbano", "Veloces"],
};

export function transportadora(nombre: string): Transportadora {
  return { nombre, ...(FICHA[nombre] ?? { caja: BLANCO, marca: "#2563eb" }) };
}

/** Las transportadoras del país. Sin país, una muestra de varios. */
export function flotaDe(pais: string | null): Transportadora[] {
  if (!pais) return ["Coordinadora", "Moovin", "Envía", "Starken", "Cargo Expreso (CAEX)", "Swayp", "Red Logistic", "Urbano"].map(transportadora);
  return (LISTA[pais] ?? PAISES.find((p) => p.nombre === pais)?.transp ?? []).map(transportadora);
}

export type CifrasFlota = { guias: number; camino: number; novedad: number; entregadas: number; devueltas: number };

const clave = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");

/** Cuenta las guías de una transportadora en la base. Sin base devuelve null. */
export function cifrasDe(bolsa: Bolsa | null, nombre: string, pais: string | null): CifrasFlota | null {
  if (!bolsa) return null;
  const c: CifrasFlota = { guias: 0, camino: 0, novedad: 0, entregadas: 0, devueltas: 0 };
  const busco = clave(nombre);
  for (const g of bolsa.guias) {
    if ((pais && g.pais !== pais) || !g.transportadora || g.estado === "cancelada") continue;
    if (clave(nombreTransportadora(g.transportadora, g.pais)) !== busco && clave(g.transportadora) !== busco) continue;
    c.guias += 1;
    if (g.estado === "entregada") c.entregadas += 1;
    else if (g.estado === "devuelta") c.devueltas += 1;
    else if (g.estado === "con_novedad") c.novedad += 1;
    else c.camino += 1;
  }
  return c;
}
