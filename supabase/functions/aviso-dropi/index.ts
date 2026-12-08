// Recibe al instante los avisos (webhook) de Dropi cuando cambia una orden o su guía, por país.
// URL que se pega en Dropi (campo "Webhook" de la tienda de integración):
//   Ecuador: https://<proyecto>.supabase.co/functions/v1/aviso-dropi?pais=EC
//   Chile:   https://<proyecto>.supabase.co/functions/v1/aviso-dropi?pais=CL
// Se publica con "Verify JWT" APAGADO (Dropi no manda token de Supabase).
// Seguridad: el aviso NO se cree tal cual. Con el número de orden que trae, se vuelve a pedir la orden a la API de Dropi
// con nuestro token (DROPI_EC_TOKEN / DROPI_CL_TOKEN) y se guarda lo que diga Dropi. Un aviso falso solo provoca una relectura.
// Opcional: DROPI_AVISO_CLAVE → si existe, la URL debe llevar &clave=<ese valor>.
import { PAISES_DROPI, convertir, dropi, guardarOrdenes, ordenDe, registrarAviso, tokenDe } from "../_shared/dropi.ts";

// Busca el número de orden y la guía en el aviso, venga como venga (Dropi no publica el formato del webhook).
function claves(a: any) {
  const o = a?.order ?? a?.data?.order ?? a?.data ?? a?.objects ?? a ?? {};
  const id = o.id ?? o.order_id ?? a?.order_id ?? a?.id ?? null;
  const guia = o.shipping_guide ?? o.guide ?? o.guia ?? a?.shipping_guide ?? a?.guide ?? null;
  return { id: id != null && /^\d+$/.test(String(id)) ? String(id) : null, guia: guia ? String(guia) : null };
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const c = PAISES_DROPI[(url.searchParams.get("pais") || "").toUpperCase()];
  if (!c) return Response.json({ error: "Falta ?pais=EC o ?pais=CL en la URL" }, { status: 400 });
  if (req.method !== "POST") return Response.json({ ok: true, pais: c.pais, listo: !!tokenDe(c) });
  const clave = (Deno.env.get("DROPI_AVISO_CLAVE") || "").trim();
  if (clave && url.searchParams.get("clave") !== clave) return Response.json({ error: "Clave no válida" }, { status: 401 });

  const cuerpo = await req.text();
  let aviso: any;
  try { aviso = JSON.parse(cuerpo); } catch { aviso = Object.fromEntries(new URLSearchParams(cuerpo)); }
  const { id, guia } = claves(aviso);

  const trabajo = (async () => {
    let fallo: string | null = null;
    try {
      let o: any = null;
      if (tokenDe(c) && id) o = ordenDe(await dropi(c, `orders/myorders/${id}`));
      else if (tokenDe(c) && guia) o = ordenDe(await dropi(c, `orders/myorderbyguide/${encodeURIComponent(guia)}`));
      if (!tokenDe(c)) fallo = `Falta DROPI_${c.codigo}_TOKEN: el aviso solo quedó en el historial`;
      else { const x = o && convertir(c, Array.isArray(o) ? o[0] : o);
        if (x) await guardarOrdenes([x], "aviso Dropi"); else fallo = "El aviso no trae número de orden ni guía"; }
    } catch (e) { fallo = String((e as Error).message); console.error("aviso-dropi", c.codigo, id, guia, fallo); }
    await registrarAviso(c.pais, aviso, fallo);
  })();
  // @ts-ignore EdgeRuntime existe dentro de Supabase
  if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(trabajo); else await trabajo;
  return Response.json({ ok: true, pais: c.pais, orden: id, guia });
});
