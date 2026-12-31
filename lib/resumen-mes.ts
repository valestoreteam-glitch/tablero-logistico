import type { Bolsa } from "@/lib/medir";
import { PLATAFORMA, plataformasDe } from "@/lib/plataformas-pais";

/** Las guías que una plataforma despachó en un mes y cómo terminaron. */
export type FilaMes = {
  id: string;
  nombre: string;
  color: string;
  despachadas: number;
  entregadas: number;
  devueltas: number;
  /** Sin datos no es cero: la plataforma no tiene guías registradas en ese mes. */
  hay: boolean;
  /** Por qué no hay datos, cuando se sabe. */
  nota?: string;
};

export const cerradas = (f: FilaMes) => f.entregadas + f.devueltas;
export const pctDevolucion = (f: FilaMes) => (cerradas(f) ? (100 * f.devueltas) / cerradas(f) : null);

/** Con menos guías cerradas que estas, la diferencia entre dos plataformas puede ser casualidad. */
export const MINIMO = 20;

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const nombreMes = (m: string) => `${MESES[Number(m.slice(5, 7)) - 1]} de ${m.slice(0, 4)}`;
export function moverMes(m: string, n: number): string {
  const d = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}
const mesBogota = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Bogota" }).slice(0, 7);
export const mesActual = () => mesBogota(new Date());

/** Mes en hora de Colombia. Las fechas sin hora se toman tal cual. */
function mesDe(iso: string): string {
  if (iso.length <= 10) return iso.slice(0, 7);
  const t = Date.parse(iso);
  return Number.isNaN(t) ? iso.slice(0, 7) : mesBogota(new Date(t));
}

export const esPlataforma = (id: string, valor: string) => {
  const v = valor.toLowerCase().trim();
  return v === id || (id === "drop" && v === "boxful");
};

/** Deja en la bolsa solo lo de una plataforma. */
export function soloPlataforma(b: Bolsa | null, id: string): Bolsa | null {
  if (!b || id === "todas") return b;
  const es = (f: { plataforma: string }) => esPlataforma(id, f.plataforma);
  return { ...b, pedidos: b.pedidos.filter(es), guias: b.guias.filter(es), novedades: b.novedades.filter(es), entregas: b.entregas.filter(es), recaudos: b.recaudos.filter(es), despacho: [] };
}

/** Resumen del mes con las guías de la base. Cuenta guías distintas, no movimientos. */
export function resumenMes(bolsa: Bolsa | null, pais: string | null, mes: string): FilaMes[] | null {
  if (!bolsa) return null;
  const cierre = new Map<string, string>();
  for (const e of bolsa.entregas) if (e.numero_guia) cierre.set(`${e.plataforma}|${e.numero_guia}`, e.resultado);
  return plataformasDe(pais).map((id) => {
    const f: FilaMes = { id, ...PLATAFORMA[id], despachadas: 0, entregadas: 0, devueltas: 0, hay: false };
    const vistas = new Set<string>();
    let alguna = false;
    for (const g of bolsa.guias) {
      if (!esPlataforma(id, g.plataforma) || (pais && g.pais !== pais)) continue;
      alguna = true;
      if (!g.fecha_creacion || g.estado === "cancelada" || mesDe(g.fecha_creacion) !== mes) continue;
      const k = g.numero_guia || `id-${g.id}`;
      if (vistas.has(k)) continue;
      vistas.add(k);
      f.despachadas += 1;
      const fin = g.numero_guia ? cierre.get(`${g.plataforma}|${g.numero_guia}`) : undefined;
      if (g.estado === "entregada" || (g.estado !== "devuelta" && fin === "entregado")) f.entregadas += 1;
      else if (g.estado === "devuelta" || fin === "devuelto") f.devueltas += 1;
    }
    f.hay = f.despachadas > 0;
    if (!f.hay) f.nota = alguna ? `Sin guías en ${nombreMes(mes)}` : "Todavía no llegan guías de esta plataforma";
    return f;
  });
}

const f1 = (n: number) => n.toFixed(1).replace(".", ",");

/** Qué plataforma va mejor. Solo lo dice si hay guías cerradas suficientes. */
export function lectura(filas: FilaMes[]): string | null {
  const con = filas.filter((f) => f.hay);
  if (con.length < 2) return null;
  const listas = con.filter((f) => cerradas(f) >= MINIMO).sort((a, b) => pctDevolucion(a)! - pctDevolucion(b)!);
  const faltan = con.filter((f) => cerradas(f) < MINIMO);
  const pocas = faltan.length ? ` ${faltan.map((f) => f.nombre).join(" y ")} todavía no ${faltan.length > 1 ? "tienen" : "tiene"} ${MINIMO} guías cerradas: falta esperar para comparar.` : "";
  if (listas.length < 2) return `Aún no alcanza para decir cuál funciona mejor.${pocas}`;
  const [a, b] = [listas[0], listas[listas.length - 1]];
  if (pctDevolucion(b)! - pctDevolucion(a)! < 1) return `Van parejas: ${listas.map((f) => `${f.nombre} ${f1(pctDevolucion(f)!)} %`).join(", ")} de devolución.${pocas}`;
  return `${a.nombre} es la que menos devuelve: ${f1(pctDevolucion(a)!)} %, frente a ${f1(pctDevolucion(b)!)} % de ${b.nombre}.${pocas}`;
}

export function textoResumen(filas: FilaMes[], pais: string | null, mes: string): string {
  const con = filas.filter((f) => f.hay);
  return [
    `Resumen de ${nombreMes(mes)} · ${pais ?? "Todos los países"}`,
    ...con.map((f) => {
      const p = pctDevolucion(f);
      return `${f.nombre}: ${f.despachadas} despachadas, ${f.entregadas} entregadas, ${f.devueltas} devueltas${p == null ? "" : ` (devolución ${f1(p)} % de las cerradas)`}`;
    }),
    lectura(filas) ?? "",
  ].filter(Boolean).join("\n");
}
