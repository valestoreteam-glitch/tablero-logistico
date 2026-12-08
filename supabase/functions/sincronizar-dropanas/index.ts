// Copia los pedidos de DroPanas (Venezuela) a vale-logistica. Corre dentro de Supabase (cada 30 min por pg_cron).
// Secretos: DROPANAS_API_KEY (llave live_sk_… que el usuario pega en Supabase). SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY ya vienen en Supabase.
// No guarda nombre, teléfono, cédula ni dirección del cliente. Parámetros: ?dias=120 (carga inicial), ?prueba=1 (solo prueba la conexión).
// Documentación de la API: app.dropanas.com/api/documentacion (base /api/v1, Bearer, 100 peticiones por minuto).
const DP = "https://app.dropanas.com/api/v1";
const base = { plataforma: "dropanas", pais: "Venezuela", moneda: "USD", origen_dato: "dropanas_api" };
const TRANSPORTADORA: Record<string, string> = { domicilio: "Pídelo y Punto", oficina: "Tealca", zoom: "ZOOM", menssajero: "MRW" };
const num = (v: unknown) => { const n = Number(v); return v == null || v === "" || isNaN(n) ? null : n; };
const fecha = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) && !isNaN(Date.parse(v)) ? v : null);
const dias = (a?: string | null, b?: string | null) => { if (!a || !b) return null; const d = (Date.parse(b) - Date.parse(a)) / 864e5; return isNaN(d) ? null : Math.max(0, Math.floor(d)); };
const limpio = (s: unknown) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/_/g, " ").trim();
const espera = (ms: number) => new Promise((s) => setTimeout(s, ms));

async function pedir(url: string, metodo: string, cuerpo: unknown, cab: Record<string, string>) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { method: metodo, headers: { "Content-Type": "application/json", Accept: "application/json", ...cab }, body: cuerpo == null ? undefined : JSON.stringify(cuerpo) });
    if ((r.status === 429 || r.status === 503) && i < 3) { await espera(1000 * Number(r.headers.get("Retry-After") || 10)); continue; }
    const t = await r.text();
    if (!r.ok) throw new Error(`Error ${r.status} en ${url.split("?")[0]}: ${t.slice(0, 300)}`);
    return t ? JSON.parse(t) : null;
  }
}

// Estado de DroPanas (tracking.status, p. ej. "En reparto") → estados que ya usa el tablero.
function estadoGuia(s: string) {
  if (s.startsWith("entreg") || s === "pagado") return "entregada";
  if (s.includes("devol")) return "devuelta";
  if (s.startsWith("cancel")) return "cancelada";
  if (s.includes("novedad") || s === "reprogramado" || s === "escalado") return "con_novedad";
  if (["en camino", "en transito", "bodega destino", "en oficina", "en reparto"].includes(s)) return "en_transito";
  return "creada"; // pendiente, generada, en revision, en preparacion
}

function convertir(o: any) {
  const id = Number(o.id);
  const tr = o.tracking || {};
  const s = limpio(tr.status ?? o.status_actual ?? o.estado);
  const dir = o.direccion || {};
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
    const final = est === "entregada" || est === "devuelta" ? fecha(o.fecha_entrega) || fecha(o.updated_at) : null;
    guia = { ...fila, transportadora: transp, numero_guia: String(numero), pedido_externo: ped.pedido_externo,
      departamento: ped.departamento, ciudad: ped.ciudad, fecha_creacion: creado, fecha_estado_final: final, estado: est,
      flete: num(o.flete_usd ?? o.costo_envio_usd ?? o.transportation_price), valor_recaudo: Number(o.collections) === 0 ? valor : null };
    if (final) ent = { ...fila, transportadora: transp, numero_guia: guia.numero_guia, ciudad: ped.ciudad, fecha_final: final,
      resultado: est === "entregada" ? "entregado" : "devuelto", dias_entrega: dias(creado, final), flete_ida: guia.flete };
  }
  return { ped, guia, ent };
}

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const llave = (Deno.env.get("DROPANAS_API_KEY") || "").trim();
  try {
    if (q.get("prueba")) {
      const sin = await fetch(`${DP}/ordenes?per_page=1`, { headers: { Accept: "application/json" } });
      const con = llave ? await fetch(`${DP}/ordenes?per_page=1`, { headers: { Accept: "application/json", Authorization: `Bearer ${llave}` } }) : null;
      const cuerpo = con ? await con.text() : "";
      let muestra: unknown = null;
      try { const o = JSON.parse(cuerpo)?.data?.[0]; if (o) muestra = Object.keys(o); } catch { /* no es JSON */ }
      return Response.json({ sin_llave: sin.status, con_llave: con?.status ?? "no hay llave guardada",
        modo: con?.headers.get("X-DroPanas-Mode") ?? null, campos_de_un_pedido: muestra,
        detalle: con && !con.ok ? cuerpo.slice(0, 160) : null });
    }
    if (!llave) return Response.json({ error: "Falta el secreto DROPANAS_API_KEY" }, { status: 500 });
    const n = Number(q.get("dias") || 7);
    // DroPanas filtra por fecha de creación en hora de Venezuela (UTC-4).
    const desde = new Date(Date.now() - 4 * 36e5 - n * 864e5).toISOString().slice(0, 10);
    const ordenes: any[] = [];
    for (let p = 1; p < 500; p++) {
      const r = await pedir(`${DP}/ordenes?desde=${desde}&per_page=100&page=${p}`, "GET", null, { Authorization: `Bearer ${llave}` });
      const filas = Array.isArray(r) ? r : r?.data || [];
      ordenes.push(...filas);
      if (!filas.length || !r?.links?.next) break;
      await espera(700); // queda muy por debajo de 100 peticiones por minuto
    }
    const P: any[] = [], G: any[] = [], E: any[] = [];
    for (const o of ordenes) { if (o.is_sandbox) continue; const c = convertir(o); P.push(c.ped); if (c.guia) G.push(c.guia); if (c.ent) E.push(c.ent); }
    const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const res: Record<string, number> = { dropanas: ordenes.length };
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
