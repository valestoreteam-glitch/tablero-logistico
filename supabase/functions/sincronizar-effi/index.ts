// Revisa Effi cada 5 minutos (Effi no manda avisos: su API solo deja consultar) y actualiza vale-logistica.
// Cada guía que cambia de estado queda en movimientos_guia, así aparece en "Movimientos de guías en vivo".
// Reemplaza la sincronización de Grok (dejó de escribir el 3 dic 2026).
// Cada país tiene su propia cuenta de Effi, con su propia llave (Effi › Administración › Usuarios › Ver más detalles; vence a los 360 días).
// Secretos en Supabase: EFFI_API_KEY_CO, EFFI_API_KEY_GT, EFFI_API_KEY_EC, EFFI_API_KEY_DO, EFFI_API_KEY_CR (EFFI_API_KEY sirve para Colombia).
// Se revisan solo las cuentas que tengan llave guardada.
// Parámetros: ?pais=CO|GT|EC|DO|CR (solo esa cuenta) · ?dias=N (ventana por fecha de creación, por defecto 60) · ?prueba=1 (no escribe).
// No guarda datos personales: de la guía solo toma ciudad/departamento de destino, transportadora, número, valores y estado.
import { registrarMovimiento } from "../_shared/movimientos.ts";

const API = "https://effi.com.co/api";
// effi_id debe ser único por plataforma: el id de guía se repite entre cuentas, así que cada país suma su desplazamiento.
// Colombia queda sin desplazamiento para seguir sobre las filas que ya cargó Grok.
const CUENTAS: Record<string, { pais: string; moneda: string; base: number }> = {
  CO: { pais: "Colombia", moneda: "COP", base: 0 },
  GT: { pais: "Guatemala", moneda: "GTQ", base: 100_000_000 },
  EC: { pais: "Ecuador", moneda: "USD", base: 200_000_000 },
  DO: { pais: "República Dominicana", moneda: "DOP", base: 300_000_000 },
  CR: { pais: "Costa Rica", moneda: "CRC", base: 400_000_000 },
};
const llaveDe = (c: string) => (Deno.env.get(`EFFI_API_KEY_${c}`) || (c === "CO" ? Deno.env.get("EFFI_API_KEY") : "") || "").trim();
const espera = (ms: number) => new Promise((s) => setTimeout(s, ms));
const num = (v: unknown) => { const n = Number(v); return v == null || v === "" || isNaN(n) ? null : n; };
const dia = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);
const limpio = (s: unknown) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
const hoyBogota = (masDias = 0) => new Date(Date.now() + masDias * 864e5).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });

// Estado de Effi (texto de la transportadora o estado global Effi) → estados del tablero.
export function estadoGuia(estado: string, estadoEffi: string, vigente: unknown) {
  if (String(vigente) === "0") return "cancelada";
  const s = `${limpio(estado)} | ${limpio(estadoEffi)}`;
  if (/devuel|devoluc|retorn/.test(s)) return "devuelta";
  if (/entregad/.test(s)) return "entregada";
  if (/anulad|cancelad/.test(s)) return "cancelada";
  if (/novedad|incidenc|no entreg|reprogram|ausente|direccion errada|rehus/.test(s)) return "con_novedad";
  if (/transit|reparto|camino|despach|recogid|recolect|bodega|oficina|ruta|distribuc|admitid/.test(s)) return "en_transito";
  return "creada";
}

async function effi(ruta: string, llave: string) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`${API}/${ruta}`, { headers: { Authorization: `Bearer ${llave}`, Accept: "application/json" } });
    if (r.status === 429 && i < 3) { await espera(1000 * Number(r.headers.get("Retry-After") || 5)); continue; }
    const t = await r.text();
    if (!r.ok) throw new Error(`Effi ${r.status} en ${ruta.split("?")[0]}: ${t.slice(0, 200)}`);
    return JSON.parse(t);
  }
}

async function rest(metodo: string, ruta: string, cuerpo?: unknown, prefer?: string) {
  const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/${ruta}`, { method: metodo, body: cuerpo == null ? undefined : JSON.stringify(cuerpo),
    headers: { apikey: sk, Authorization: `Bearer ${sk}`, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(`${ruta.split("?")[0]} ${r.status}: ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : null;
}
const guardar = (tabla: string, filas: unknown[]) =>
  filas.length ? rest("POST", `${tabla}?on_conflict=plataforma,effi_id`, filas, "resolution=merge-duplicates,return=minimal") : null;

async function sincronizar(codigo: string, llave: string, dias: number, prueba: boolean) {
  const cta = CUENTAS[codigo];
    // 1. Guías de Effi creadas en la ventana (Effi las lista de la más reciente a la más antigua).
    const guias: any[] = [];
    for (let p = 1; p <= 100; p++) {
      const r = await effi(`guia_transporte?desde=${hoyBogota(-dias)}&hasta=${hoyBogota()}&pagina=${p}&por_pagina=100`, llave);
      guias.push(...(r?.data ?? []));
      if (!r?.paginacion || p >= Number(r.paginacion.total_paginas || 1)) break;
    }
    // 2. Estado que ya tiene la base para esas guías, para saber cuáles cambiaron.
    const previo = new Map<number, string>();
    const ids = [...new Set(guias.map((g) => cta.base + Number(g.id)).filter((x) => x > cta.base))];
    for (let i = 0; i < ids.length; i += 150) {
      const filas = await rest("GET", `guias?select=effi_id,estado&plataforma=eq.effi&effi_id=in.(${ids.slice(i, i + 150).join(",")})`);
      for (const f of filas ?? []) previo.set(Number(f.effi_id), String(f.estado));
    }
    // 3. Traducir, guardar y registrar los movimientos.
    const filasGuia: any[] = [], cierres: any[] = [], cambios: any[] = [];
    for (const g of guias) {
      const id = cta.base + Number(g.id);
      if (!Number(g.id)) continue;
      const original = String(g.estado || g.estado_efficommerce || "");
      const est = estadoGuia(g.estado, g.estado_efficommerce, g.vigente);
      const pais = cta.pais;
      const final = est === "entregada" || est === "devuelta" ? dia(g.fecha_estado_final) : null;
      const base = { plataforma: "effi", effi_id: id, pais, moneda: g.divisa || cta.moneda, origen_dato: "effi_api" };
      const numero = g.guia ? String(g.guia) : null;
      filasGuia.push({ ...base, transportadora: g.nombre_transportadora || g.nombre_transportadora_efficommerce || null,
        numero_guia: numero, pedido_externo: g.id_ref ? String(g.id_ref) : (g.id_transaccion ? String(g.id_transaccion) : null),
        departamento: g.nombre_provincia_destinatario ?? null, ciudad: g.nombre_ciudad_destinatario ?? null,
        fecha_creacion: dia(g.fecha_trans), fecha_estado_final: final, estado: est,
        flete: num(g.valor_flete), valor_recaudo: String(g.recaudo) === "1" ? num(g.valor_recaudo) : null });
      if (final && numero) cierres.push({ ...base, transportadora: g.nombre_transportadora ?? null, numero_guia: numero,
        ciudad: g.nombre_ciudad_destinatario ?? null, fecha_final: final, resultado: est === "entregada" ? "entregado" : "devuelto" });
      if (previo.get(id) !== est) cambios.push({ g, id, est, original, pais, numero });
    }
    if (prueba) return { pais: cta.pais, prueba: true, guias: guias.length, cambios: cambios.length,
      estados: Object.entries(guias.reduce((a: Record<string, number>, g) => { const k = `${g.estado} | ${g.estado_efficommerce}`; a[k] = (a[k] || 0) + 1; return a; }, {})).slice(0, 30),
      campos: guias[0] ? Object.keys(guias[0]).length : 0 };
    for (let i = 0; i < filasGuia.length; i += 500) await guardar("guias", filasGuia.slice(i, i + 500));
    for (let i = 0; i < cierres.length; i += 500) await guardar("entregas_devoluciones", cierres.slice(i, i + 500));
    // La primera vez (base sin esa guía) no se inunda el historial: solo se registra si ya existía o si es de los últimos 3 días.
    const reciente = Date.now() - 3 * 864e5;
    let movimientos = 0;
    for (const c of cambios) {
      const nueva = !previo.has(c.id);
      if (nueva && Date.parse(c.g.fecha_trans || "") < reciente) continue;
      await registrarMovimiento({ plataforma: "effi", pais: c.pais, pedido_id: c.id, pedido_externo: c.g.id_transaccion ? String(c.g.id_transaccion) : null,
        numero_guia: c.numero, transportadora: c.g.nombre_transportadora ?? null, ciudad: c.g.nombre_ciudad_destinatario ?? null,
        estado: c.est, estado_original: c.original || null, evento: "sincronizacion_effi",
        ocurrio: c.est === "entregada" || c.est === "devuelta" ? (c.g.fecha_estado_final || null) : null });
      movimientos++;
    }
    return { pais: cta.pais, guias: guias.length, cambios: cambios.length, movimientos, cierres: cierres.length };
}

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const prueba = q.get("prueba") === "1";
  const dias = Math.min(400, Math.max(1, Number(q.get("dias") || 60)));
  const solo = (q.get("pais") || "").toUpperCase();
  const codigos = Object.keys(CUENTAS).filter((c) => (!solo || c === solo) && llaveDe(c));
  if (!codigos.length) return Response.json({ error: "No hay llaves de Effi guardadas (EFFI_API_KEY_CO, _GT, _EC, _DO, _CR) en Supabase › Edge Functions › Secrets" }, { status: 400 });
  const resultado: Record<string, unknown> = {};
  for (const c of codigos) {
    try { resultado[c] = await sincronizar(c, llaveDe(c), dias, prueba); }
    catch (e) { resultado[c] = { error: String((e as Error).message) }; }
  }
  return Response.json({ ok: true, resultado });
});
