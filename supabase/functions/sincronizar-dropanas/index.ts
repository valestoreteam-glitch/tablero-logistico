// Copia los pedidos de DroPanas (Venezuela) a vale-logistica. Corre dentro de Supabase (cada 30 min por pg_cron).
// Secretos: DROPANAS_API_KEY (llave live_sk_… que el usuario pega en Supabase). SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY ya vienen en Supabase.
// No guarda nombre, teléfono, cédula ni dirección del cliente. Parámetros: ?dias=120 (carga inicial), ?prueba=1 (solo prueba la conexión).
// Documentación de la API: app.dropanas.com/api/documentacion (base /api/v1, Bearer, 100 peticiones por minuto).
import { DP, cargarOficinas, convertir, espera, guardar, pedir } from "../_shared/dropanas.ts";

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
    const oficinas = await cargarOficinas(llave, [...new Set(ordenes.map((o) => String(o.tipo_entrega || "")))]);
    const P: any[] = [], G: any[] = [], E: any[] = [];
    for (const o of ordenes) { if (o.is_sandbox) continue; const c = convertir(o, oficinas); P.push(c.ped); if (c.guia) G.push(c.guia); if (c.ent) E.push(c.ent); }
    const res: Record<string, number> = { dropanas: ordenes.length };
    for (const [tabla, filas] of [["pedidos", P], ["guias", G], ["entregas_devoluciones", E]] as const) { await guardar(tabla, filas); res[tabla] = filas.length; }
    return Response.json({ ok: true, desde, ...res });
  } catch (e) {
    return Response.json({ error: String((e as Error).message) }, { status: 500 });
  }
});
