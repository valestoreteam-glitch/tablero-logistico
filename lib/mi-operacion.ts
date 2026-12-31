/**
 * Registros que cada persona escribe en «Mi operación». Se guardan solo en su navegador.
 * No importar nada de la base ni de la operación propia: esta página abre sin clave.
 */
import { PLATAFORMA, plataformasDe, PLATAFORMAS_PAIS } from "@/lib/plataformas-pais";
import type { FilaMes } from "@/lib/resumen-mes";

export const CLAVE = "vale-mi-operacion-v1";
/** null = no lo ha escrito. No es lo mismo que cero. */
export type Registro = { despachadas: number | null; entregadas: number | null; devueltas: number | null; /** Día en que se subió el reporte del que salieron. Sin él, se escribieron a mano. */ reporte?: string };
/** Clave: «2027-01|Guatemala|effi». */
export type Registros = Record<string, Registro>;
export const CAMPOS = ["despachadas", "entregadas", "devueltas"] as const;
export const VACIO: Registro = { despachadas: null, entregadas: null, devueltas: null };
export const claveDe = (mes: string, pais: string, plat: string) => `${mes}|${pais}|${plat}`;

const numero = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 1e7 ? v : null);

/** Acepta solo registros bien formados; lo demás lo descarta. */
export function limpiar(dato: unknown): Registros {
  const r: Registros = {};
  if (!dato || typeof dato !== "object") return r;
  for (const [k, v] of Object.entries(dato as Record<string, unknown>)) {
    const [mes, pais, plat] = k.split("|");
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes) || !Object.hasOwn(PLATAFORMAS_PAIS, pais ?? "") || !Object.hasOwn(PLATAFORMA, plat ?? "") || !v || typeof v !== "object") continue;
    const f = v as Record<string, unknown>;
    const reg: Registro = { despachadas: numero(f.despachadas), entregadas: numero(f.entregadas), devueltas: numero(f.devueltas) };
    if (typeof f.reporte === "string" && /^\d{4}-\d{2}-\d{2}$/.test(f.reporte)) reg.reporte = f.reporte;
    if (CAMPOS.some((c) => reg[c] != null)) r[claveDe(mes, pais, plat)] = reg;
  }
  return r;
}

/** `clave`: con cuenta, cada persona guarda aparte aunque compartan el navegador. */
export function leer(clave = CLAVE): Registros {
  try { return limpiar(JSON.parse(localStorage.getItem(clave) ?? "{}")); } catch { return {}; }
}

export function errorDe(r: Registro): string | null {
  if (r.despachadas == null) return r.entregadas != null || r.devueltas != null ? "Falta escribir cuántas guías despachó." : null;
  if ((r.entregadas ?? 0) + (r.devueltas ?? 0) > r.despachadas) return "Entregadas más devueltas no puede pasar de las despachadas.";
  return null;
}

export function filasDe(reg: Registros, pais: string, mes: string): FilaMes[] {
  return plataformasDe(pais).map((id) => {
    const r = reg[claveDe(mes, pais, id)] ?? VACIO;
    const hay = r.despachadas != null && !errorDe(r);
    return { id, ...PLATAFORMA[id], despachadas: r.despachadas ?? 0, entregadas: r.entregadas ?? 0, devueltas: r.devueltas ?? 0, hay, nota: errorDe(r) ? "Revise los números" : "Sin datos este mes" };
  });
}
