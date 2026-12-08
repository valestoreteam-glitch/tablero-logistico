// Código común de DroPanas: llamadas a la API y traducción de un pedido a las tablas del tablero.
export const DP = "https://app.dropanas.com/api/v1";
export const base = { plataforma: "dropanas", pais: "Venezuela", moneda: "USD", origen_dato: "dropanas_api" };
const TRANSPORTADORA: Record<string, string> = { domicilio: "Pídelo y Punto", oficina: "Tealca", zoom: "ZOOM", menssajero: "MRW" };
export const num = (v: unknown) => { const n = Number(v); return v == null || v === "" || isNaN(n) ? null : n; };
export const fecha = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) && !isNaN(Date.parse(v)) ? v : null);
export const dias = (a?: string | null, b?: string | null) => { if (!a || !b) return null; const d = (Date.parse(b) - Date.parse(a)) / 864e5; return isNaN(d) ? null : Math.max(0, Math.floor(d)); };
export const limpio = (s: unknown) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/_/g, " ").trim();
export const espera = (ms: number) => new Promise((s) => setTimeout(s, ms));

export async function pedir(url: string, metodo: string, cuerpo: unknown, cab: Record<string, string>) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { method: metodo, headers: { "Content-Type": "application/json", Accept: "application/json", ...cab }, body: cuerpo == null ? undefined : JSON.stringify(cuerpo) });
    if ((r.status === 429 || r.status === 503) && i < 3) { await espera(1000 * Number(r.headers.get("Retry-After") || 10)); continue; }
    const t = await r.text();
    if (!r.ok) throw new Error(`Error ${r.status} en ${url.split("?")[0]}: ${t.slice(0, 300)}`);
    return t ? JSON.parse(t) : null;
  }
}

// Estado de DroPanas (tracking.status, p. ej. "En reparto") → estados que ya usa el tablero.
export function estadoGuia(s: string) {
  if (s.startsWith("entreg") || s === "pagado") return "entregada";
  if (s.includes("devol")) return "devuelta";
  if (s.startsWith("cancel")) return "cancelada";
  if (s.includes("novedad") || s === "reprogramado" || s === "escalado") return "con_novedad";
  if (["en camino", "en transito", "bodega destino", "en oficina", "en reparto"].includes(s)) return "en_transito";
  return "creada"; // pendiente, generada, en revision, en preparacion
}

// Oficinas de retiro (Tealca, ZOOM, MRW) → ciudad y estado. La API no trae la dirección del pedido,
// así que la ciudad sale de la oficina elegida. Los pedidos a domicilio quedan sin ciudad.
export type Oficinas = Record<string, { ciudad: string | null; estado: string | null }>;
const CARRIER: Record<string, [string, string]> = { oficina: ["tealca", "oficina_id"], zoom: ["zoom", "oficina_zoom_id"], menssajero: ["mrw", "agencia_menssajero_id"] };
export async function cargarOficinas(llave: string, tipos = ["oficina", "zoom", "menssajero"]) {
  const mapa: Oficinas = {};
  for (const t of tipos) {
    const [carrier] = CARRIER[t] || [];
    if (!carrier) continue;
    try {
      const r = await pedir(`${DP}/oficinas?carrier=${carrier}&per_page=1000`, "GET", null, { Authorization: `Bearer ${llave}` });
      for (const of of (Array.isArray(r) ? r : r?.data || [])) {
        const ciudad = of.ciudad?.nombre ?? of.ciudad ?? of.city ?? null, estado = of.estado?.nombre ?? of.estado ?? of.state ?? null;
        mapa[`${t}:${of.id}`] = { ciudad: typeof ciudad === "string" ? ciudad : null, estado: typeof estado === "string" ? estado : null };
      }
    } catch { /* sin catálogo: el pedido queda sin ciudad */ }
  }
  return mapa;
}

export function convertir(o: any, oficinas: Oficinas = {}) {
  const id = Number(o.id);
  const tr = o.tracking || {};
  const s = limpio(tr.status ?? o.status_actual ?? o.estado);
  const t = String(o.tipo_entrega || "domicilio");
  const of = CARRIER[t] ? oficinas[`${t}:${o[CARRIER[t][1]]}`] : undefined;
  const dir = o.direccion || { ciudad: of?.ciudad ?? null, estado: of?.estado ?? null };
  const prods: any[] = Array.isArray(o.productos) ? o.productos : [];
  const total = prods.length ? prods.reduce((a, p) => a + (num(p.subtotal) ?? (num(p.precio_unitario) ?? 0) * (num(p.cantidad) ?? 1)), 0) : null;
  const valor = total ?? num(o.precio_venta_usd);
  const creado = fecha(o.created_at);
  const transp = TRANSPORTADORA[String(o.tipo_entrega || "domicilio")] || String(o.tipo_entrega || "") || null;
  const est = estadoGuia(s);
  const fila = { ...base, effi_id: id };
  const ped = { ...fila, pedido_externo: String(o.external_reference || o.referencia_externa || tr.numero_guia || id), fecha_pedido: creado,
    departamento: dir.estado ?? null, ciudad: dir.ciudad ?? null, valor,
    estado: est === "cancelada" ? "cancelado" : s === "pendiente" || o.estado_aprobacion === "pendiente_aprobacion" ? "recibido" : "confirmado",
    motivo: null };
  let guia: any = null, ent: any = null;
  const numero = tr.guia_transportadora || tr.numero_guia;
  if (numero && s !== "pendiente") { // en "Pendiente" la orden aún no sale de bodega
    const final = est === "entregada" || est === "devuelta" ? fecha(tr.fecha_entrega) || fecha(o.fecha_entrega) || fecha(o.updated_at) : null;
    guia = { ...fila, transportadora: transp, numero_guia: String(numero), pedido_externo: ped.pedido_externo,
      departamento: ped.departamento, ciudad: ped.ciudad, fecha_creacion: creado, fecha_estado_final: final, estado: est,
      flete: num(o.flete_usd ?? o.costo_envio_usd ?? o.transportation_price), valor_recaudo: Number(o.collections) === 0 ? valor : null };
    if (final) ent = { ...fila, transportadora: transp, numero_guia: guia.numero_guia, ciudad: ped.ciudad, fecha_final: final,
      resultado: est === "entregada" ? "entregado" : "devuelto", dias_entrega: dias(creado, final), flete_ida: guia.flete };
  }
  return { ped, guia, ent };
}


// Guarda filas en vale-logistica (upsert por plataforma + effi_id).
export async function guardar(tabla: string, filas: unknown[]) {
  const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  for (let i = 0; i < filas.length; i += 500)
    await pedir(`${url}/rest/v1/${tabla}?on_conflict=plataforma,effi_id`, "POST", filas.slice(i, i + 500),
      { apikey: sk, Authorization: `Bearer ${sk}`, Prefer: "resolution=merge-duplicates,return=minimal" });
}
