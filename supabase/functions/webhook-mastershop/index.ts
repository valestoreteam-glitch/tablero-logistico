// Recibe los avisos (webhooks) de Mastershop y actualiza vale-logistica al instante.
// El tablero escucha Supabase Realtime, así que cada aviso se ve en segundos.
// Seguridad: Mastershop no firma los avisos. La URL lleva ?t=<RUTA> (valor difícil de adivinar) y se rechaza lo demás.
// No publiques esta URL. Si se filtra, cambia RUTA, vuelve a desplegar y vuelve a registrar los webhooks.
// No guarda datos personales del cliente. La sincronización cada 30 min (sincronizar-mastershop) sigue como respaldo.
// Desplegar con "Verify JWT" APAGADO: Mastershop no manda JWT.
import { registrarMovimiento } from "../_shared/movimientos.ts";

const PAIS: Record<string, string> = { COP: "Colombia", PEN: "Perú", USD: "Ecuador", GTQ: "Guatemala", CRC: "Costa Rica",
  HNL: "Honduras", NIO: "Nicaragua", DOP: "República Dominicana", CLP: "Chile", VES: "Venezuela" };
const num = (v: unknown) => { const n = Number(v); return v == null || v === "" || isNaN(n) ? null : n; };
const dia = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);
const RUTA = "CAMBIAR"; // El valor real está solo en la función desplegada en Supabase (no se guarda en el repositorio).
const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });

async function upsert(tabla: string, fila: Record<string, unknown>) {
  const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/${tabla}?on_conflict=plataforma,effi_id`, {
    method: "POST",
    headers: { apikey: sk, Authorization: `Bearer ${sk}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([fila]),
  });
  if (!r.ok) throw new Error(`${tabla} ${r.status}: ${(await r.text()).slice(0, 300)}`);
}

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const token = RUTA;
  if (!token || q.get("t") !== token) return new Response("no", { status: 401 });
  if (req.method !== "POST") return Response.json({ ok: true, listo: "webhook-mastershop" });
  let aviso: any;
  try { aviso = await req.json(); } catch { return Response.json({ error: "cuerpo no es JSON" }, { status: 400 }); }
  const b = aviso?.body ?? aviso ?? {};
  const evento = String(aviso?.eventName || "");
  const id = Number(b.id_order ?? b.idOrder);
  if (!id) return Response.json({ ok: true, ignorado: "sin id_order", evento });
  try {
    const st = Number(b.id_status || 0);
    const tx = b.order_transaction || {};
    const dir = b.shipping_address || {};
    const log = b.order_logistics || {};
    const cs = b.carrier_status_info || {};
    const moneda = tx.currency || "COP";
    const base = { plataforma: "mastershop", effi_id: id, pais: PAIS[moneda] || "Colombia", origen_dato: "mastershop_webhook" };
    const externo = String(b.external_order_id || id);
    const ciudad = dir.city ?? null, depto = dir.state ?? null;
    const hechos: string[] = [];
    let estadoMov: string = st === 9 ? "cancelado" : st === 1 ? "recibido" : "confirmado";

    // Pedido: siempre.
    const ped: Record<string, unknown> = { ...base, moneda, pedido_externo: externo, departamento: depto, ciudad,
      estado: st === 9 ? "cancelado" : st === 1 ? "recibido" : "confirmado" };
    const creado = dia(b.date_created_order); if (creado) ped.fecha_pedido = creado;
    if (num(tx.total) != null) ped.valor = num(tx.total);
    await upsert("pedidos", ped); hechos.push("pedido");

    // Guía: cuando ya hay número de guía.
    const numero = log.carrier_tracking_code || b.carrier_tracking_code;
    if (numero) {
      const carrier = String(cs.carrier_status || "").toLowerCase();
      const estado = st === 8 ? "entregada" : st === 10 ? "devuelta" : st === 9 ? "cancelada"
        : carrier.includes("novedad") || b.carrier_novelty ? "con_novedad" : st >= 5 ? "en_transito" : "creada";
      const guia: Record<string, unknown> = { ...base, moneda, numero_guia: String(numero), pedido_externo: externo, departamento: depto, ciudad, estado };
      if (log.carrier_name) guia.transportadora = log.carrier_name;
      if (num(log.shipping_rate) != null) guia.flete = num(log.shipping_rate);
      if (st === 3 || st === 4) guia.fecha_creacion = hoy();
      if (st === 8 || st === 10) guia.fecha_estado_final = hoy();
      if (tx.payment_method === "cod" && num(tx.total) != null) guia.valor_recaudo = num(tx.total);
      await upsert("guias", guia); hechos.push("guia");
      estadoMov = estado;
      if (st === 8 || st === 10) {
        const ent: Record<string, unknown> = { ...base, moneda, numero_guia: String(numero), ciudad, fecha_final: hoy(), resultado: st === 8 ? "entregado" : "devuelto" };
        if (log.carrier_name) ent.transportadora = log.carrier_name;
        await upsert("entregas_devoluciones", ent); hechos.push("cierre");
      }
    }

    // Novedad: evento "Pedido con Novedad".
    const nov = b.carrier_novelty;
    if (nov) {
      await upsert("novedades", { ...base, numero_guia: numero ? String(numero) : null, ciudad, fecha_novedad: new Date().toISOString(),
        motivo: nov.description || nov.noveltyCode || "Novedad de la transportadora", tipo: "Novedad de transportadora", transportadora: log.carrier_name ?? null });
      hechos.push("novedad");
    }
    // Historial: cada aviso queda como un movimiento con su hora.
    const original = cs.carrier_status || b.status_name || b.status?.name || (nov ? "Pedido con novedad" : null) || evento || `Estado ${st}`;
    await registrarMovimiento({ plataforma: "mastershop", pais: base.pais, pedido_id: id, pedido_externo: externo,
      numero_guia: numero ? String(numero) : null, transportadora: log.carrier_name ?? null, ciudad,
      estado: nov && estadoMov !== "entregada" && estadoMov !== "devuelta" ? "con_novedad" : estadoMov,
      estado_original: String(original), evento: evento || null,
      detalle: nov ? (nov.description || nov.noveltyCode || null) : null,
      ocurrio: cs.carrier_status_date || cs.date || b.date_updated || null });
    hechos.push("movimiento");
    return Response.json({ ok: true, evento, id_order: id, id_status: st, hechos });
  } catch (e) {
    return Response.json({ error: String((e as Error).message), evento, id_order: id }, { status: 500 });
  }
});
