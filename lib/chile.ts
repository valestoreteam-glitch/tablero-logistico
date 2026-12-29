// Chile por Dropi: cobertura, semáforo de entregas y condiciones de cada transportadora.
// Fuente: carpeta pública de Dropi "Información Pública Transportadoras CHILE" (Drive), leída el 28 dic 2026.
import datos from "@/data/chile-dropi.json";

export const TRANSPORTADORAS_CL = ["Blue Express", "Starken", "Veloces", "Wiilog"];

export type ComunaCL = {
  region: string;
  comuna: string;
  /** A: con y sin recaudo · S: solo sin recaudo · N: no llega. Orden de TRANSPORTADORAS_CL. */
  cobertura: string;
  /** % entregado según el semáforo de Dropi (Wiilog no aparece en ese semáforo). */
  entregas: (number | null)[];
};

export const COMUNAS_CL: ComunaCL[] = (datos.comunas as [string, string, string, (number | null)[]][]).map(([region, comuna, cobertura, entregas]) => ({ region, comuna, cobertura, entregas }));

export const FUENTE_SEMAFORO_CL = "Semáforo de Dropi Chile (13 jul 2026)";

export type ColorCL = "verde" | "amarillo" | "rojo" | "pendiente" | "sin";

/** Mismos cortes de Colombia, sobre lo no entregado: verde menos de 24 %, amarillo menos de 29 %, rojo desde 29 %. */
export function colorEntregaCL(entregado: number | null): ColorCL {
  if (entregado === null) return "pendiente";
  const no = 100 - entregado;
  return no < 24 ? "verde" : no < 29 ? "amarillo" : "rojo";
}

/** % entregado de la transportadora en la comuna; con "Todas", el mejor entre las que llegan. */
export function entregaCL(c: ComunaCL, tr: string): number | null {
  const v = TRANSPORTADORAS_CL.map((t, i) => (c.cobertura[i] !== "N" && (tr === "Todas" || tr === t) ? c.entregas[i] ?? null : null)).filter((x): x is number => x !== null);
  return v.length ? Math.max(...v) : null;
}

/** Días de Blue Express (servicio Express) por región. Referencia de sus condiciones generales, no de Dropi. */
export function tiempoBlueCL(region: string): string {
  const dias: Record<string, number> = { "Arica y Parinacota": 4, "Tarapacá": 3, Antofagasta: 3, "Aysén": 7, Magallanes: 9 };
  return `Blue Express: ${dias[region] ?? 2} días hacia la capital regional (referencia). El exacto, en el cotizador de Dropi`;
}

export const pct = (n: number) => `${n.toFixed(1).replace(".", ",")} %`;

export function lineaCL(c: ComunaCL, i: number): string {
  const k = c.cobertura[i];
  if (k === "N") return "no llega";
  const e = c.entregas[i] ?? null;
  return `${k === "S" ? "solo sin recaudo" : "con y sin recaudo"} · ${e === null ? "sin dato de entregas" : `${pct(e)} entregado`}`;
}

export const CONDICIONES_CL: Record<string, string[]> = {
  "Blue Express": ["Recaudo máximo por guía: $150.000 CLP", "Hasta 3 kg; si pasa, refactura", "2 intentos de entrega", "Paga con efectivo o tarjeta; no transferencia ni cheque", "Permite cambiar la dirección dentro de la misma región", "No cobra el despacho por logística inversa, según Dropi"],
  Starken: ["Recaudo máximo por guía: $150.000 CLP", "Hasta 3 kg; si pasa, refactura", "3 intentos de entrega", "Paga con efectivo o tarjeta; no transferencia ni cheque", "Cambio de dirección solo dentro de la misma comuna", "Sí cobra el despacho por logística inversa, según Dropi"],
  Veloces: ["Solo Región Metropolitana", "Recaudo máximo por guía: $100.000 CLP", "Hasta 3 kg; si pasa, refactura", "3 intentos de entrega", "Paga con efectivo o tarjeta; no transferencia ni cheque", "Sí cobra el despacho por logística inversa, según Dropi"],
  Wiilog: ["Solo Región Metropolitana", "Recaudo máximo por guía: $150.000 CLP", "Hasta 10 kg; si pasa, refactura", "3 intentos de entrega", "Paga con efectivo o transferencia; no tarjeta ni cheque", "Sí cobra el despacho por logística inversa, según Dropi"],
};
