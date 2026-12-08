// Recibe al instante los avisos (webhooks) de Drop (soydrop.com) para Honduras y Guatemala
// y actualiza el estado del pedido y de su guía en vale-logistica. El tablero escucha esas tablas en tiempo real.
//
// URL que se pega en Drop › Configuración › Integraciones › Notificaciones:
//   Honduras:  https://<proyecto>.supabase.co/functions/v1/aviso-drop?pais=HN
//   Guatemala: https://<proyecto>.supabase.co/functions/v1/aviso-drop?pais=GT
// Secretos (Supabase › Edge Functions › Secrets):
//   DROP_HN_WEBHOOK_SECRET / DROP_GT_WEBHOOK_SECRET  → el "Secret del webhook" de cada cuenta de Drop.
//   DROP_HN_REENVIO / DROP_GT_REENVIO (opcional)      → la URL que Drop tenía antes (p. ej. un Google Apps Script),
//                                                       para que siga recibiendo los mismos avisos tal cual.
// Se publica con "Verify JWT" APAGADO: Drop no manda token de Supabase; la seguridad es la firma X-Drop-Signature.
// No guarda datos personales del cliente: el aviso de Drop no los trae.

import { registrarMovimiento } from "../_shared/movimientos.ts";

const PAISES: Record<string, { pais: string; moneda: string }> = {
  HN: { pais: "Honduras", moneda: "HNL" },
  GT: { pais: "Guatemala", moneda: "GTQ" },
};

async function hmacHex(secreto: string, texto: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(texto)));
  return [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Formato de Drop: X-Drop-Signature: t=<timestamp>,v1=<hmac>; se firma `${t}.${cuerpo tal cual llega}`.
async function firmaValida(cuerpo: string, cabecera: string, secreto: string) {
  const m = cabecera.match(/t=(\d+),v1=([0-9a-f]+)/i);
  if (!m) return false;
  const esperada = await hmacHex(secreto, `${m[1]}.${cuerpo}`);
  const dada = m[2].toLowerCase();
  if (dada.length !== esperada.length) return false;
  let d = 0; for (let i = 0; i < dada.length; i++) d |= dada.charCodeAt(i) ^ esperada.charCodeAt(i);
  return d === 0;
}

const limpio = (s: unknown) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[_-]/g, " ").trim();

// Estado de Drop (status en inglés + statusLabel en español) → estados que ya usa el tablero.
// Drop avisa que puede sumar estados nuevos: lo que no se reconoce queda como "creada" y se guarda el texto original.
export function estadoGuia(status: string, etiqueta: string) {
  const s = `${limpio(status)} | ${limpio(etiqueta)}`;
  if (/devol|return|rts|retorn/.test(s)) return "devuelta";
  if (/entregad|delivered|completed|pagad/.test(s)) return "entregada";
  if (/cancel|anulad|rechaz/.test(s)) return "cancelada";
  if (/novedad|incid|issue|fail|fallid|reprogram|no contesta|ausente/.test(s)) return "con_novedad";
  if (/route|ruta|transit|camino|reparto|despach|shipped|picked|recolect|bodega destino|oficina/.test(s)) return "en_transito";
  return "creada";
}

// effi_id es numérico en las tablas: se usa el número de la orden de Drop (DRP-10482 → 10482).
const numeroOrden = (n: unknown) => { const m = String(n ?? "").match(/(\d+)\s*$/); return m ? Number(m[1]) : null; };
const fecha = (v: unknown) => (typeof v === "string" && !isNaN(Date.parse(v)) ? v : null);

async function guardar(tabla: string, filas: unknown[]) {
  const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/${tabla}?on_conflict=plataforma,effi_id`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: sk, Authorization: `Bearer ${sk}`, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(filas),
  });
  if (!r.ok) throw new Error(`${tabla} ${r.status}: ${(await r.text()).slice(0, 300)}`);
}

async function rest(metodo: string, ruta: string, cuerpo: unknown, prefer = "return=minimal") {
  const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/${ruta}`, { method: metodo, body: JSON.stringify(cuerpo),
    headers: { "Content-Type": "application/json", apikey: sk, Authorization: `Bearer ${sk}`, Prefer: prefer } });
  if (!r.ok) throw new Error(`${ruta.split("?")[0]} ${r.status}: ${(await r.text()).slice(0, 300)}`);
}

// Historial: cada aviso de Drop (de cualquier tipo, también los que Drop agregue a futuro) queda en avisos_entrantes.
// El aviso de Drop no trae nombre, teléfono ni dirección del cliente.
async function registrar(pais: string, aviso: any, error: string | null) {
  try { await rest("POST", "avisos_entrantes", [{ plataforma: "drop", tipo_evento: String(aviso?.type || "desconocido"),
    cuerpo: { ...aviso, pais }, procesado: !error, error }]); }
  catch (e) { console.error("aviso-drop historial", String((e as Error).message)); }
}

// Reenvía el aviso tal cual (mismo cuerpo y misma firma) a la URL anterior, para no romper lo que ya la usaba.
async function reenviar(destino: string, cuerpo: string, req: Request) {
  const cab: Record<string, string> = { "Content-Type": "application/json" };
  for (const h of ["X-Drop-Event-Id", "X-Drop-Event-Type", "X-Drop-Signature"]) { const v = req.headers.get(h); if (v) cab[h] = v; }
  try { await fetch(destino, { method: "POST", headers: cab, body: cuerpo, redirect: "follow" }); }
  catch (e) { console.error("aviso-drop reenvío", String((e as Error).message)); }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const codigo = (new URL(req.url).searchParams.get("pais") || "").toUpperCase();
  const cfg = PAISES[codigo];
  if (!cfg) return Response.json({ error: "Falta ?pais=HN o ?pais=GT en la URL" }, { status: 400 });
  const secreto = (Deno.env.get(`DROP_${codigo}_WEBHOOK_SECRET`) || "").trim();
  const cuerpo = await req.text();
  // Mientras el secreto no esté guardado, solo se reenvía a la URL anterior para que no deje de recibir avisos.
  if (!secreto) {
    const destino = (Deno.env.get(`DROP_${codigo}_REENVIO`) || "").trim();
    if (destino.startsWith("https://")) await reenviar(destino, cuerpo, req);
    return Response.json({ ok: true, aviso: "Falta el secreto del webhook en Supabase; solo se reenvió" });
  }
  if ( !(await firmaValida(cuerpo, req.headers.get("X-Drop-Signature") || "", secreto)))
    return Response.json({ error: "Firma no válida" }, { status: 401 });

  let aviso: any;
  try { aviso = JSON.parse(cuerpo); } catch { return Response.json({ error: "JSON no válido" }, { status: 400 }); }
  const d = aviso?.data || {};
  const id = numeroOrden(d.orderNumber);

  // Drop pide responder 2xx en menos de 10 segundos: se responde ya y se guarda en segundo plano.
  const trabajo = (async () => {
    const destino = (Deno.env.get(`DROP_${codigo}_REENVIO`) || "").trim();
    if (destino.startsWith("https://")) await reenviar(destino, cuerpo, req);
    // Los "eventos de prueba" de Drop (test: true) solo quedan en el historial, no crean pedidos.
    if (id == null || aviso.test || aviso.type !== "order.status_changed") { await registrar(cfg.pais, aviso, null); return; }
    let fallo: string | null = null;
    try {
      const est = estadoGuia(d.status, d.statusLabel);
      const cuando = fecha(d.occurredAt) || fecha(aviso.createdAt);
      const fila = { plataforma: "drop", effi_id: id, pais: cfg.pais, moneda: cfg.moneda, origen_dato: "drop_webhook" };
      const pedidoExterno = String(d.orderNumber);
      await guardar("pedidos", [{ ...fila, pedido_externo: pedidoExterno,
        estado: est === "cancelada" ? "cancelado" : est === "creada" && /pend|confirm|regist/.test(limpio(d.status)) ? "recibido" : "confirmado" }]);
      if (d.shipmentNumber && est !== "cancelada") {
        const final = est === "entregada" || est === "devuelta" ? cuando : null;
        const guia = String(d.shipmentNumber);
        await guardar("guias", [{ ...fila, numero_guia: guia, pedido_externo: pedidoExterno, estado: est,
          estado_origen: String(d.statusLabel || d.status || ""),
          ...(d.shippingCost != null && !isNaN(Number(d.shippingCost)) ? { flete: Number(d.shippingCost) } : {}), ...(final ? { fecha_estado_final: final.slice(0, 10) } : {}) }]);
        // Novedades: se abre al entrar en novedad y se cierra sola cuando la guía se entrega o se devuelve.
        if (est === "con_novedad")
          await guardar("novedades", [{ ...fila, numero_guia: guia, fecha_novedad: cuando, motivo: [d.statusLabel || d.status, ...(Array.isArray(d.reasons) ? d.reasons.map((r: any) => typeof r === "string" ? r : r?.label ?? r?.reason ?? JSON.stringify(r)) : [])].filter(Boolean).join(" · "),
            estado_origen: String(d.status || ""), resultado: "abierta" }]);
        else if (final)
          await rest("PATCH", `novedades?plataforma=eq.drop&effi_id=eq.${id}&resultado=eq.abierta`,
            { resultado: est === "entregada" ? "solucionada" : "no_solucionada", fecha_cierre: cuando });
        if (final) await guardar("entregas_devoluciones", [{ ...fila, numero_guia: String(d.shipmentNumber), fecha_final: final,
          resultado: est === "entregada" ? "entregado" : "devuelto" }]);
      }
      await registrarMovimiento({ plataforma: "drop", pais: cfg.pais, pedido_id: id, pedido_externo: pedidoExterno,
        numero_guia: d.shipmentNumber ? String(d.shipmentNumber) : null, transportadora: d.carrier ?? d.carrierName ?? null, ciudad: null,
        estado: est, estado_original: String(d.statusLabel || d.status || ""), evento: aviso.type, ocurrio: cuando,
        detalle: est === "con_novedad" && Array.isArray(d.reasons) ? d.reasons.map((r: any) => typeof r === "string" ? r : r?.label ?? r?.reason ?? "").filter(Boolean).join(" · ") || null : null });
    } catch (e) { fallo = String((e as Error).message); console.error("aviso-drop", codigo, d.orderNumber, d.status, fallo); }
    await registrar(cfg.pais, aviso, fallo);
  })();
  // @ts-ignore EdgeRuntime existe dentro de Supabase
  if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(trabajo); else await trabajo;
  return Response.json({ ok: true, pais: cfg.pais, orden: d.orderNumber ?? null, estado: d.status ?? null });
});
