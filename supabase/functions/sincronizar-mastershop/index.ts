// Copia los pedidos de Mastershop a vale-logistica. Corre dentro de Supabase (cada 30 min por pg_cron).
// Secretos: MASTERSHOP_API_KEY (lo pega el usuario). SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY ya vienen en Supabase.
// No guarda datos personales del cliente. Parámetros: ?dias=120 (carga inicial), ?prueba=1 (solo prueba la conexión).
const MS = "https://prod.api.mastershop.com";
const PAIS: Record<string, string> = { COP: "Colombia", PEN: "Perú", USD: "Ecuador", GTQ: "Guatemala", CRC: "Costa Rica",
  HNL: "Honduras", NIO: "Nicaragua", DOP: "República Dominicana", CLP: "Chile", VES: "Venezuela" };
const num = (v: unknown) => { const n = Number(v); return v == null || v === "" || isNaN(n) ? null : n; };
const fecha = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) && !isNaN(Date.parse(v)) ? v : null);
const dias = (a?: string, b?: string) => { if (!a || !b) return null; const d = (Date.parse(b) - Date.parse(a)) / 864e5; return isNaN(d) ? null : Math.max(0, Math.floor(d)); };

async function pedir(url: string, metodo: string, cuerpo: unknown, cab: Record<string, string>) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { method: metodo, headers: { "Content-Type": "application/json", Accept: "application/json", ...cab }, body: cuerpo == null ? undefined : JSON.stringify(cuerpo) });
    if (r.status === 429 && i < 3) { await new Promise((s) => setTimeout(s, 1000 * Number(r.headers.get("Retry-After") || 5))); continue; }
    const t = await r.text();
    if (!r.ok) throw new Error(`Error ${r.status} en ${url.split("?")[0]}: ${t.slice(0, 300)}`);
    return t ? JSON.parse(t) : null;
  }
}

function convertir(o: any) {
  let st = Number(o.idOrderStatus || o.orderStatusId || 0);
  const nombre = String(o.orderStatus || "").toLowerCase();
  if (!st) st = nombre.includes("cancel") ? 9 : nombre.includes("entreg") ? 8 : nombre.includes("devuel") ? 10 : nombre.includes("tránsito") || nombre.includes("transito") ? 6 : 1;
  const cli = o.clientInfo || {};
  const moneda = o.currency || "COP";
  const base = { plataforma: "mastershop", effi_id: Number(o.idOrder), pais: PAIS[moneda] || "Colombia", moneda, origen_dato: "mastershop_api" };
  const ped = { ...base, pedido_externo: String(o.externalOrderId || o.idOrder), fecha_pedido: fecha(o.createdAt),
    departamento: cli.state ?? null, ciudad: cli.city ?? null, valor: num(o.totalOrder),
    estado: st === 9 ? "cancelado" : st === 1 ? "recibido" : "confirmado", motivo: o.cancelReason ?? null };
  let guia: any = null, ent: any = null;
  if (o.carrierTrackingCode) {
    const est = ({ 8: "entregada", 10: "devuelta", 9: "cancelada" } as Record<number, string>)[st] || (o.hasNovelty ? "con_novedad" : st >= 5 ? "en_transito" : "creada");
    const final = st === 8 || st === 10 ? fecha(o.lastCarrierStatusUpdate) : null;
    guia = { ...base, transportadora: o.carrierName ?? null, numero_guia: String(o.carrierTrackingCode), pedido_externo: ped.pedido_externo,
      departamento: cli.state ?? null, ciudad: cli.city ?? null, fecha_creacion: fecha(o.shipmentDate) || fecha(o.createdAt), fecha_estado_final: final,
      estado: est, flete: num(o.shippingRate), valor_recaudo: o.paymentMethod === "cod" ? num(o.totalOrder) : null };
    if (st === 8 || st === 10) ent = { ...base, transportadora: o.carrierName ?? null, numero_guia: guia.numero_guia, ciudad: cli.city ?? null,
      fecha_final: final, resultado: st === 8 ? "entregado" : "devuelto", dias_entrega: dias(guia.fecha_creacion ?? undefined, final ?? undefined), flete_ida: guia.flete };
  }
  return { ped, guia, ent };
}

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  // La pasarela ya verificó la firma del JWT (Verify JWT activo); aquí solo se mira que sea de rol service_role.
  let esServicio = false;
  try { const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").split(".")[1] || "";
    esServicio = JSON.parse(atob(jwt.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((jwt.length + 3) % 4))).role === "service_role"; } catch { /* no es JWT */ }
  // La llave puede venir del secreto de Supabase o, solo para llamadas con la service key (GitHub Actions), del header x-mastershop-key.
  const llaveMS = (Deno.env.get("MASTERSHOP_API_KEY") || (esServicio ? req.headers.get("x-mastershop-key") : "") || "").trim();
  try {
    if (q.get("prueba")) {
      const sin = await fetch(`${MS}/api/orders/list?page=1&limit=1`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const con = llaveMS ? await fetch(`${MS}/api/orders/list?page=1&limit=1`, { method: "POST", headers: { "Content-Type": "application/json", "ms-api-key": llaveMS }, body: "{}" }) : null;
      return Response.json({ sin_llave: sin.status, con_llave: con?.status ?? "no hay llave guardada", detalle: con ? (await con.text()).slice(0, 120) : null });
    }
    if (!llaveMS) return Response.json({ error: "Falta el secreto MASTERSHOP_API_KEY" }, { status: 500 });
    const n = Number(q.get("dias") || 5);
    const desde = new Date(Date.now() - n * 864e5).toISOString().slice(0, 10) + "T00:00:00Z";
    const ordenes: any[] = [];
    for (let p = 1; p < 1000; p++) {
      const r = await pedir(`${MS}/api/orders/list?page=${p}&limit=50`, "POST", { startDate: desde }, { "ms-api-key": llaveMS });
      const filas = Array.isArray(r) ? r : r?.data || [];
      if (!filas.length) break;
      ordenes.push(...filas);
    }
    const P: any[] = [], G: any[] = [], E: any[] = [];
    for (const o of ordenes) { const c = convertir(o); P.push(c.ped); if (c.guia) G.push(c.guia); if (c.ent) E.push(c.ent); }
    const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const res: Record<string, number> = { mastershop: ordenes.length };
    for (const [tabla, filas] of [["pedidos", P], ["guias", G], ["entregas_devoluciones", E]] as const) {
      for (let i = 0; i < filas.length; i += 500)
        await pedir(`${url}/rest/v1/${tabla}?on_conflict=plataforma,effi_id`, "POST", filas.slice(i, i + 500),
          { apikey: sk, Authorization: `Bearer ${sk}`, Prefer: "resolution=merge-duplicates,return=minimal" });
      res[tabla] = filas.length;
    }
    return Response.json({ ok: true, desde, ...res });
  } catch (e) {
    return Response.json({ error: String((e as Error).message) }, { status: 500 });
  }
});
