import type { Bolsa } from "@/lib/medir";

/** Un pedido ya cerrado. Cada guía cuenta una sola vez, aunque esté en guías y en cierres. */
export type Cierre = { pais: string; plataforma: string; moneda: string; mes: string; devuelto: boolean; flete: number | null };
export type Lado = { n: number; conFlete: number; suma: number; promedio: number | null };
export type Mes = { entregados: Lado; devueltos: Lado; fletes: number | null; porVenta: number | null; faltan: number };
export type Grupo = { clave: string; pais: string; plataforma: string; moneda: string; cierres: number; conFlete: number; meses: Map<string, Mes> };

const MONEDAS: Record<string, string> = { GTQ: "Q", HNL: "L", NIO: "C$", CRC: "₡", PEN: "S/", USD: "US$", DOLAR: "US$", DÓLAR: "US$", DOP: "RD$", VES: "Bs" };
const moneda = (m: string | null) => { const c = (m ?? "").trim(); return MONEDAS[c.toUpperCase()] ?? c; };
/** Un flete en 0 es un flete sin dato, no un envío gratis. */
const util = (n: number | null | undefined) => (n != null && n > 0 ? n : null);
const estadoDe = (e: string) => (/^entregad[ao]$/.test(e) ? "entregado" : /^devuelt[ao]$/.test(e) ? "devuelto" : null);

/** Un pedido entregado y su cierre comparten país, plataforma y número de guía. Devuelve también cuántos no tienen fecha. */
export function cierresDe(bolsa: Bolsa): { cierres: Cierre[]; sinFecha: number } {
  const clave = (f: { pais: string; plataforma: string; numero_guia: string | null }) => `${f.pais}|${f.plataforma.toLowerCase().trim()}|${f.numero_guia}`;
  const filas = new Map<string, { pais: string; plataforma: string; moneda: string; fecha: string | null; estado: string; flete: number | null }>();
  for (const e of bolsa.entregas) {
    const estado = estadoDe(e.resultado);
    if (estado) filas.set(e.numero_guia ? clave(e) : `cierre-${e.id}`, { pais: e.pais, plataforma: e.plataforma.toLowerCase().trim(), moneda: moneda(e.moneda), fecha: e.fecha_final, estado, flete: util(e.flete_ida) });
  }
  for (const g of bolsa.guias) {
    const k = g.numero_guia ? clave(g) : `guia-${g.id}`, previo = filas.get(k), estado = estadoDe(g.estado) ?? previo?.estado;
    if (!estado) continue;
    filas.set(k, { pais: g.pais, plataforma: g.plataforma.toLowerCase().trim(), moneda: moneda(g.moneda) || previo?.moneda || "", fecha: previo?.fecha ?? g.fecha_estado_final, estado, flete: util(g.flete) ?? previo?.flete ?? null });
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

/** Cierres inventados para la demostración (?demo=1). */
export function cierresDemo(hoy = new Date()): Cierre[] {
  const r: Cierre[] = [];
  for (const [pais, plataforma, mon, base, dec] of [["Colombia", "mastershop", "COP", 15800, 0], ["Colombia", "effi", "COP", 14900, 0], ["Guatemala", "drop", "Q", 31, 2]] as const)
    for (let i = 20; i >= 0; i--) {
      const mes = new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth() - i, 1)).toISOString().slice(0, 7);
      const n = 40 + ((i * 7) % 23), f = 10 ** dec;
      for (let j = 0; j < n; j++) { const devuelto = j % 5 === 0; r.push({ pais, plataforma, moneda: mon, mes, devuelto, flete: j === 7 ? null : Math.round(base * (1 + (20 - i) * 0.009 + ((j * 13 + i) % 11) / 100 + (devuelto ? 0.04 : 0)) * f) / f }); }
    }
  return r;
}
