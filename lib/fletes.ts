import type { Bolsa } from "@/lib/medir";
import { PAISES } from "@/lib/paises";
import { PLATAFORMAS } from "@/lib/plataformas";

/** Un pedido ya cerrado. Cada guía cuenta una sola vez, aunque esté en guías y en cierres. */
export type Cierre = { pais: string; plataforma: string; moneda: string; mes: string; devuelto: boolean; flete: number | null };
export type Lado = { n: number; conFlete: number; suma: number; promedio: number | null };
export type Mes = { entregados: Lado; devueltos: Lado; fletes: number | null; porVenta: number | null; faltan: number; aMano?: boolean };
export type Grupo = { clave: string; pais: string; plataforma: string; moneda: string; cierres: number; conFlete: number; meses: Map<string, Mes> };

const MONEDAS: Record<string, string> = { GTQ: "Q", HNL: "L", NIO: "C$", CRC: "₡", PEN: "S/", USD: "US$", DOLAR: "US$", DÓLAR: "US$", DOP: "RD$", VES: "Bs" };
const moneda = (m: string | null) => { const c = (m ?? "").trim(); return MONEDAS[c.toUpperCase()] ?? c; };
/** Un flete en 0 es un flete sin dato, no un envío gratis. */
const util = (n: number | null | undefined) => (n != null && n > 0 ? n : null);
const estadoDe = (e: string) => (/^entregad[ao]$/.test(e) ? "entregado" : /^devuelt[ao]$/.test(e) ? "devuelto" : null);

const plat = (p: string) => { const v = p.toLowerCase().trim(); return PLATAFORMAS.find((x) => x.campo === "plataforma" && x.claves.includes(v))?.id ?? v; };

/** Un pedido entregado y su cierre comparten país, plataforma y número de guía. Devuelve también cuántos no tienen fecha. */
export function cierresDe(bolsa: Bolsa): { cierres: Cierre[]; sinFecha: number } {
  const clave = (f: { pais: string; plataforma: string; numero_guia: string | null }) => `${f.pais}|${plat(f.plataforma)}|${f.numero_guia}`;
  const filas = new Map<string, { pais: string; plataforma: string; moneda: string; fecha: string | null; estado: string; flete: number | null }>();
  for (const e of bolsa.entregas) {
    const estado = estadoDe(e.resultado);
    if (estado) filas.set(e.numero_guia ? clave(e) : `cierre-${e.id}`, { pais: e.pais, plataforma: plat(e.plataforma), moneda: moneda(e.moneda), fecha: e.fecha_final, estado, flete: util(e.flete_ida) });
  }
  for (const g of bolsa.guias) {
    const k = g.numero_guia ? clave(g) : `guia-${g.id}`, previo = filas.get(k), estado = estadoDe(g.estado) ?? previo?.estado;
    if (!estado) continue;
    filas.set(k, { pais: g.pais, plataforma: plat(g.plataforma), moneda: moneda(g.moneda) || previo?.moneda || "", fecha: previo?.fecha ?? g.fecha_estado_final, estado, flete: util(g.flete) ?? previo?.flete ?? null });
  }
  const cierres: Cierre[] = [];
  let sinFecha = 0;
  for (const f of filas.values()) {
    if (!f.fecha) { sinFecha += 1; continue; }
    // La fecha viene sola o con hora: con hora se pasa al día de Colombia.
    const dia = f.fecha.length > 10 ? new Date(f.fecha).toLocaleDateString("en-CA", { timeZone: "America/Bogota" }) : f.fecha;
    cierres.push({ pais: f.pais, plataforma: f.plataforma, moneda: f.moneda, mes: dia.slice(0, 7), devuelto: f.estado === "devuelto", flete: f.flete });
  }
  return { cierres, sinFecha };
}

const lado = (filas: Cierre[]): Lado => {
  const con = filas.filter((f) => f.flete != null), suma = con.reduce((a, f) => a + (f.flete as number), 0);
  return { n: filas.length, conFlete: con.length, suma, promedio: con.length ? suma / con.length : null };
};

/** (fletes de entregados + fletes de devueltos) ÷ entregados. A un pedido sin flete guardado se le pone el promedio de su mes. */
export function medirMes(filas: Cierre[]): Mes {
  const entregados = lado(filas.filter((f) => !f.devuelto)), devueltos = lado(filas.filter((f) => f.devuelto));
  const completo = entregados.promedio != null && (devueltos.n === 0 || devueltos.promedio != null);
  const fletes = completo ? entregados.promedio! * entregados.n + (devueltos.promedio ?? 0) * devueltos.n : null;
  return { entregados, devueltos, fletes, porVenta: fletes == null ? null : fletes / entregados.n, faltan: filas.filter((f) => f.flete == null).length };
}

/** Un grupo por país, plataforma y moneda. Nunca se mezclan. */
export function agrupar(cierres: Cierre[]): Grupo[] {
  const mapa = new Map<string, Cierre[]>();
  for (const c of cierres) { const k = `${c.pais}|${c.plataforma}|${c.moneda}`; mapa.set(k, [...(mapa.get(k) ?? []), c]); }
  return [...mapa].map(([clave, filas]) => {
    const porMes = new Map<string, Cierre[]>();
    for (const f of filas) porMes.set(f.mes, [...(porMes.get(f.mes) ?? []), f]);
    const { pais, plataforma, moneda } = filas[0];
    return { clave, pais, plataforma, moneda, cierres: filas.length, conFlete: filas.filter((f) => f.flete != null).length, meses: new Map([...porMes].sort(([a], [b]) => a.localeCompare(b)).map(([m, f]) => [m, medirMes(f)])) };
  }).sort((a, b) => b.conFlete - a.conFlete || b.cierres - a.cierres);
}

export const hace1Ano = (mes: string) => `${Number(mes.slice(0, 4)) - 1}${mes.slice(4)}`;
export const cambio = (hoy: number | null | undefined, antes: number | null | undefined) => (hoy != null && antes ? ((hoy - antes) / antes) * 100 : null);

/** El último mes con flete de entregados, contra el mismo mes del año anterior o, si no lo hay, contra el primer mes guardado. */
export function alza(g: Grupo): { mes: string; hoy: number; contra: string; antes: number; anual: boolean } | null {
  const con = [...g.meses].filter(([, m]) => m.entregados.promedio != null);
  const ultimo = con.at(-1);
  if (!ultimo) return null;
  const anual = con.find(([m]) => m === hace1Ano(ultimo[0])), ref = anual ?? con[0];
  if (ref[0] === ultimo[0]) return null;
  return { mes: ultimo[0], hoy: ultimo[1].entregados.promedio!, contra: ref[0], antes: ref[1].entregados.promedio!, anual: !!anual };
}

/** Totales de un mes escritos a mano: entregados, sus fletes, devueltos y sus fletes. */
export type AMano = { e: number; fe: number; d: number; fd: number };
export type Escritos = Record<string, Record<string, AMano>>;
export const CLAVE_ESCRITOS = "fletes-a-mano-v1";

/** Lee «1.250.000», «35,50» o «35.50». Vacío es 0; lo que no sea un número da NaN. */
export function leerNumero(t: string): number {
  const v = t.replace(/[\s$]/g, "");
  if (!v) return 0;
  if (!/^\d[\d.,]*$/.test(v)) return NaN;
  if (/^\d{1,3}([.,])\d{3}(\1\d{3})*$/.test(v)) return Number(v.replace(/[.,]/g, ""));
  const corte = Math.max(v.lastIndexOf(","), v.lastIndexOf("."));
  if (corte < 0) return Number(v);
  const entero = v.slice(0, corte), miles = v[corte] === "," ? "." : ",";
  return /^\d+$/.test(entero) || new RegExp(`^\\d{1,3}(\\${miles}\\d{3})+$`).test(entero) ? Number(`${entero.replace(/[.,]/g, "")}.${v.slice(corte + 1)}`) : NaN;
}

export function mesAMano({ e, fe, d, fd }: AMano): Mes {
  const entregados: Lado = { n: e, conFlete: e, suma: fe, promedio: fe / e };
  const devueltos: Lado = d > 0 && fd > 0 ? { n: d, conFlete: d, suma: fd, promedio: fd / d } : { n: d, conFlete: 0, suma: 0, promedio: null };
  const fletes = d > 0 && !(fd > 0) ? null : fe + fd;
  return { entregados, devueltos, fletes, porVenta: fletes == null ? null : fletes / e, faltan: d - devueltos.conFlete, aMano: true };
}

export function leerEscritos(): Escritos {
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE_ESCRITOS) ?? "{}") as Escritos, limpio: Escritos = {};
    for (const [k, meses] of Object.entries(crudo ?? {})) {
      if (k.split("|").length !== 3) continue;
      for (const [m, f] of Object.entries(meses ?? {})) if (/^\d{4}-(0[1-9]|1[0-2])$/.test(m) && f && [f.e, f.fe, f.d, f.fd].every((n) => Number.isFinite(n) && n >= 0) && f.e > 0 && f.fe > 0) (limpio[k] ??= {})[m] = f;
    }
    return limpio;
  } catch { return {}; }
}

/** Los países del tablero con sus plataformas, aunque todavía no tengan pedidos. */
const MONEDA_PAIS: Record<string, string> = { Ecuador: "US$", Venezuela: "US$" };
export const CATALOGO = PAISES.flatMap((p) => p.plataforma.split(/, | y /).map((x) => ({ pais: p.nombre, plataforma: plat(x), moneda: MONEDA_PAIS[p.nombre] ?? moneda(p.moneda) })));

/** Suma a los grupos con pedidos lo escrito a mano y los países y plataformas que aún no tienen datos. */
export function completar(grupos: Grupo[], escritos: Escritos): Grupo[] {
  const r = new Map(grupos.map((g) => [g.clave, g]));
  const vacio = (pais: string, plataforma: string, mon: string): Grupo => ({ clave: `${pais}|${plataforma}|${mon}`, pais, plataforma, moneda: mon, cierres: 0, conFlete: 0, meses: new Map() });
  for (const [clave, meses] of Object.entries(escritos)) {
    const [pais, plataforma, mon] = clave.split("|"), g = r.get(clave) ?? vacio(pais, plataforma, mon);
    const todos = new Map([...g.meses, ...Object.entries(meses).map(([m, f]) => [m, mesAMano(f)] as [string, Mes])].sort(([a], [b]) => a.localeCompare(b)));
    const suma = (f: (m: Mes) => number) => [...todos.values()].reduce((a, m) => a + f(m), 0);
    r.set(clave, { ...g, meses: todos, cierres: suma((m) => m.entregados.n + m.devueltos.n), conFlete: suma((m) => m.entregados.conFlete + m.devueltos.conFlete) });
  }
  const hay = [...r.values()];
  for (const c of CATALOGO) if (!hay.some((g) => g.pais === c.pais && g.plataforma === c.plataforma)) { const g = vacio(c.pais, c.plataforma, c.moneda); r.set(g.clave, g); }
  const orden = (g: Grupo) => { const i = PAISES.findIndex((p) => p.nombre === g.pais); return i < 0 ? PAISES.length : i; };
  return [...r.values()].sort((a, b) => orden(a) - orden(b) || b.conFlete - a.conFlete || b.cierres - a.cierres);
}

/** Cierres inventados para la demostración (?demo=1). */
export function cierresDemo(hoy = new Date()): Cierre[] {
  const r: Cierre[] = [];
  const BASES: Record<string, number> = { COP: 15800, Q: 31, L: 110, C$: 165, "₡": 3000, "S/": 14, US$: 5.5, RD$: 230, CLP: 4200 };
  for (const { pais, plataforma, moneda: mon } of CATALOGO) {
    const base = BASES[mon] ?? 100, dec = base < 50 ? 2 : 0;
    for (let i = 20; i >= 0; i--) {
      const mes = new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth() - i, 1)).toISOString().slice(0, 7);
      const n = 40 + ((i * 7) % 23), f = 10 ** dec;
      for (let j = 0; j < n; j++) { const devuelto = j % 5 === 0; r.push({ pais, plataforma, moneda: mon, mes, devuelto, flete: j === 7 ? null : Math.round(base * (1 + (20 - i) * 0.009 + ((j * 13 + i) % 11) / 100 + (devuelto ? 0.04 : 0)) * f) / f }); }
    }
  }
  return r;
}
