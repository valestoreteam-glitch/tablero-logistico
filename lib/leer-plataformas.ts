import "server-only";
import { estadoDe } from "@/lib/leer-reporte";

/** Una guía sin datos del cliente. `fecha` null = la plataforma no la dijo. */
export type Guia = { pedido: string; fecha: string | null; estado: "abierta" | "entregada" | "devuelta" | "anulada" | "sin_despachar" };

type J = Record<string, unknown>;
const obj = (v: unknown): J => (v && typeof v === "object" && !Array.isArray(v) ? (v as J) : {});
const lista = (v: unknown): J[] => (Array.isArray(v) ? (v as J[]) : []);
const txt = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");
const dia = (v: unknown) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);
const hace = (dias: number) => new Date(Date.now() - dias * 864e5).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
const estado = (v: unknown, plataforma: string): Guia["estado"] => {
  if (/^pagad/i.test(txt(v))) return "entregada";
  const e = estadoDe(txt(v), plataforma);
  return e === "raro" ? "abierta" : e;
};

/** Error que se le puede mostrar a la persona tal cual. */
export class ErrorPlataforma extends Error {}

async function pedir(url: string, cabeceras: Record<string, string>, limite: number): Promise<J> {
  for (let i = 0; ; i++) {
    const queda = limite - Date.now();
    if (queda < 1000) throw new ErrorPlataforma("La plataforma está respondiendo lento. Se sigue intentando solo.");
    let r: Response;
    try { r = await fetch(url, { headers: { Accept: "application/json", ...cabeceras }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(Math.min(queda, 20000)) }); }
    catch { throw new ErrorPlataforma("La plataforma no respondió. Se sigue intentando solo."); }
    if ((r.status === 429 || r.status === 503) && i < 2) {
      await new Promise((s) => setTimeout(s, Math.min(8000, 1000 * Number(r.headers.get("retry-after") || 3))));
      continue;
    }
    if (r.status === 401 || r.status === 403) throw new ErrorPlataforma("La plataforma rechazó la llave. Revise que esté completa y vigente.");
    if (!r.ok) throw new ErrorPlataforma(`La plataforma respondió con un error (${r.status}). Se sigue intentando solo.`);
    try { return obj(await r.json()); } catch { throw new ErrorPlataforma("La plataforma respondió algo que no son guías. Revise la llave."); }
  }
}

const DROPI: Record<string, string> = { Colombia: "https://api.dropi.co", Ecuador: "https://api.dropi.ec", Chile: "https://api.dropi.cl" };

/** Lee las guías de los últimos `dias` con la llave de la persona. */
export async function leerConLlave(plataforma: string, pais: string, llave: string, dias: number, limite: number): Promise<Guia[]> {
  const r: Guia[] = [];
  if (plataforma === "effi") {
    for (let p = 1; p <= 100; p++) {
      const x = await pedir(`https://effi.com.co/api/guia_transporte?desde=${hace(dias)}&hasta=${hace(0)}&pagina=${p}&por_pagina=100`, { Authorization: `Bearer ${llave}` }, limite);
      for (const g of lista(x.data)) {
        if (!txt(g.id)) continue;
        r.push({ pedido: txt(g.id), fecha: dia(g.fecha_trans), estado: txt(g.vigente) === "0" ? "anulada" : estado(g.estado || g.estado_efficommerce, "effi") });
      }
      if (p >= Number(obj(x.paginacion).total_paginas || 1)) break;
    }
  } else if (plataforma === "dropanas") {
    for (let p = 1; p <= 100; p++) {
      const x = await pedir(`https://app.dropanas.com/api/v1/ordenes?desde=${hace(dias)}&per_page=100&page=${p}`, { Authorization: `Bearer ${llave}` }, limite);
      const filas = lista(x.data);
      for (const o of filas) {
        const t = obj(o.tracking);
        if (!txt(o.id) || o.is_sandbox) continue;
        const e = estado(t.status ?? o.status_actual ?? o.estado, "dropanas");
        r.push({ pedido: txt(o.id), fecha: dia(o.created_at), estado: e === "abierta" && !txt(t.guia_transportadora ?? t.numero_guia) ? "sin_despachar" : e });
      }
      if (filas.length < 100) break;
    }
  } else if (plataforma === "dropi" && DROPI[pais]) {
    const desde = hace(dias);
    for (let p = 1; p <= 100; p++) {
      const x = await pedir(`${DROPI[pais]}/integrations/orders/myorders?per_page=100&page=${p}`, { "dropi-integration-key": llave }, limite);
      const filas = lista(x.objects).length ? lista(x.objects) : lista(x.data).length ? lista(x.data) : lista(obj(x.objects).data);
      for (const o of filas) {
        const f = dia(o.created_at ?? o.createdAt);
        if (!txt(o.id) || (f && f < desde)) continue;
        const e = estado(o.status, "dropi");
        r.push({ pedido: txt(o.id), fecha: f, estado: e === "abierta" && !txt(o.shipping_guide ?? o.guide_number) ? "sin_despachar" : e });
      }
      // Dropi lista de la más nueva a la más vieja.
      const ultima = dia(filas[filas.length - 1]?.created_at);
      if (filas.length < 100 || (ultima && ultima < desde)) break;
    }
  } else throw new ErrorPlataforma("Esa plataforma no se conecta con llave en este país.");
  // Si la plataforma repite una guía entre páginas, queda la última.
  return [...new Map(r.map((g) => [g.pedido, g])).values()];
}

/** Traduce el aviso de una plataforma. null = no trae una guía (por ejemplo, un aviso de prueba). */
export function leerAviso(plataforma: string, cuerpo: unknown): Guia | null {
  const a = obj(cuerpo);
  if (plataforma === "mastershop") {
    const b = Object.keys(obj(a.body)).length ? obj(a.body) : a;
    const pedido = txt(b.id_order ?? b.idOrder), st = Number(b.id_status || 0);
    if (!pedido) return null;
    const guia = txt(obj(b.order_logistics).carrier_tracking_code ?? b.carrier_tracking_code);
    return { pedido, fecha: dia(b.date_created_order), estado: st === 8 ? "entregada" : st === 10 ? "devuelta" : st === 9 ? "anulada" : guia ? "abierta" : "sin_despachar" };
  }
  if (plataforma === "drop") {
    const d = obj(a.data), pedido = txt(d.orderNumber);
    if (!pedido || a.test || a.type !== "order.status_changed") return null;
    let e = estado(d.status, "drop");
    if (e === "abierta") e = estado(d.statusLabel, "drop");
    return { pedido, fecha: null, estado: e === "abierta" && !txt(d.shipmentNumber) ? "sin_despachar" : e };
  }
  return null;
}
