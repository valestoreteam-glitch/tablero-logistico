// Recibe los avisos (webhooks) de DroPanas al instante y actualiza el pedido en vale-logistica.
// Así el tablero cambia en segundos; sincronizar-dropanas (cada 30 min) queda de respaldo por si se pierde un aviso.
// Secretos: DROPANAS_API_KEY y DROPANAS_WEBHOOK_SECRET (el "Webhook Secret" que DroPanas muestra una sola vez al crear el webhook).
// Se publica con "Verify JWT" APAGADO, porque DroPanas no manda token de Supabase: la seguridad es la firma HMAC-SHA256.
import { DP, cargarOficinas, convertir, guardar, pedir } from "../_shared/dropanas.ts";
import { registrarMovimiento } from "../_shared/movimientos.ts";

async function firmaValida(cuerpo: string, firma: string, secreto: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(cuerpo)));
  const esperada = [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  const dada = firma.trim().toLowerCase().replace(/^sha256=/, "");
  if (dada.length !== esperada.length) return false;
  let d = 0; for (let i = 0; i < dada.length; i++) d |= dada.charCodeAt(i) ^ esperada.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const secreto = (Deno.env.get("DROPANAS_WEBHOOK_SECRET") || "").trim();
  const llave = (Deno.env.get("DROPANAS_API_KEY") || "").trim();
  const cuerpo = await req.text();
  if (!secreto || !(await firmaValida(cuerpo, req.headers.get("X-DroPanas-Signature") || "", secreto)))
    return Response.json({ error: "Firma no válida" }, { status: 401 });
  let aviso: any;
  try { aviso = JSON.parse(cuerpo); } catch { return Response.json({ error: "JSON no válido" }, { status: 400 }); }
  if (aviso.sandbox) return Response.json({ ok: true, ignorado: "sandbox" });
  const id = aviso?.datos?.orden_id ?? aviso?.datos?.pedido?.numero_dropanas;
  if (!id || !String(aviso.evento || "").startsWith("order.") && aviso.evento !== "incident.created") return Response.json({ ok: true, ignorado: aviso.evento });
  // DroPanas pide responder en menos de 5 segundos: se responde ya y el pedido se trae en segundo plano.
  const trabajo = (async () => {
    try {
      const r = await pedir(`${DP}/ordenes/${encodeURIComponent(String(id))}`, "GET", null, { Authorization: `Bearer ${llave}` });
      const o = r?.data ?? r;
      if (!o || o.is_sandbox) return;
      const c = convertir(o, await cargarOficinas(llave, [String(o.tipo_entrega || "")]));
      await guardar("pedidos", [c.ped]);
      if (c.guia) await guardar("guias", [c.guia]);
      if (c.ent) await guardar("entregas_devoluciones", [c.ent]);
      const tr = o.tracking || {};
      const original = tr.status ?? o.status_actual ?? o.estado ?? aviso.evento;
      await registrarMovimiento({ plataforma: "dropanas", pais: "Venezuela", pedido_id: Number(o.id), pedido_externo: c.ped.pedido_externo,
        numero_guia: c.guia?.numero_guia ?? null, transportadora: c.guia?.transportadora ?? null, ciudad: c.ped.ciudad,
        estado: aviso.evento === "incident.created" ? "con_novedad" : (c.guia?.estado ?? c.ped.estado),
        estado_original: original ? String(original) : null, evento: aviso.evento,
        detalle: aviso.evento === "incident.created" ? (aviso?.datos?.motivo ?? aviso?.datos?.descripcion ?? aviso?.datos?.tipo ?? null) : null,
        ocurrio: aviso.fecha ?? aviso.created_at ?? aviso.timestamp ?? null });
    } catch (e) { console.error("aviso-dropanas", aviso.evento, id, String((e as Error).message)); }
  })();
  // @ts-ignore EdgeRuntime existe dentro de Supabase
  if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(trabajo); else await trabajo;
  return Response.json({ ok: true, evento: aviso.evento, orden: id });
});
