// Lugares que se descartan de la publicidad porque no hay contra entrega. Los datos los arma scripts/generar-sin-cobertura.py.
import datos from "@/data/sin-cobertura.json";

export type Grupo = "no-llega" | "sin-pago" | "prepago" | "confirmar" | "unmerco";
export type FilaSin = { lugar: string; division: string; grupo: Grupo; detalle: string; ojo: string; /** Bodega de Unmerco que lo cubre. */ bodega: string | null; /** Se sabe con certeza en qué departamento queda. */ claro: boolean };
export type PaisSin = { nombre: string; modo: "excluir" | "solo" | "nada" | "pendiente"; total: number; fuente: string; nota: string; filas: FilaSin[]; solo: { lugar: string; division: string; con: string }[] };

export const GRUPOS: { k: Grupo; n: string; corto: string; color: string; que: string }[] = [
  { k: "no-llega", n: "No llega ninguna transportadora", corto: "No llega", color: "#fb7185", que: "No se puede despachar." },
  { k: "sin-pago", n: "Llega, pero sin contra entrega confirmada", corto: "Sin contra entrega", color: "#fb923c", que: "Solo se podría vender con pago anticipado." },
  { k: "confirmar", n: "Cobertura por confirmar", corto: "Por confirmar", color: "#c084fc", que: "Se excluye mientras la plataforma responde." },
  { k: "prepago", n: "Prepago obligatorio por regla propia", corto: "Prepago", color: "#fbbf24", que: "Alguna transportadora recauda, pero la regla de la tienda es cobrar antes de despachar." },
  { k: "unmerco", n: "Depende del producto", corto: "Depende del producto", color: "#38bdf8", que: "Se excluye o se incluye según venda o no productos de Unmerco." },
];

export const PAISES_SIN: PaisSin[] = (datos.paises as unknown as (Omit<PaisSin, "filas" | "solo"> & { filas: [string, string, Grupo, string, string, string | null][]; solo: [string, string, string][] })[]).map((p) => ({
  ...p,
  filas: p.filas.map(([lugar, division, grupo, detalle, ojo, bodega]) => ({ lugar, division, grupo, detalle, ojo, bodega, claro: !!division && !division.includes(" / ") })),
  solo: p.solo.map(([lugar, division, con]) => ({ lugar, division, con })),
}));

/** Lugares que se excluyen. Quien vende productos de Unmerco conserva los que cubre una bodega de Unmerco. */
export const aExcluir = (p: PaisSin, unmerco: boolean) => p.filas.filter((f) => !(unmerco && f.bodega));
/** Un lugar por línea, con su departamento y su país, para pegarlo en la plataforma de anuncios. */
export const paraPegar = (v: { lugar: string; division: string }[], pais: string) => v.map((f) => `${f.lugar}, ${f.division}, ${pais}`).join("\n");
