// Copia las órdenes de Dropi (Ecuador, Chile y los países que se agreguen) a vale-logistica. Respaldo cada 30 min por pg_cron;
// lo inmediato llega por aviso-dropi. Corre dentro de Supabase.
// Secretos: DROPI_EC_TOKEN, DROPI_CL_TOKEN (token de la tienda de integración de cada país). Nunca se pegan en el chat.
// Parámetros: ?pais=EC|CL (sin pais = todos los que tengan token) · ?dias=120 (carga inicial, por defecto 15) · ?prueba=1 (solo conexión).
import { PAISES_DROPI, convertir, dropi, espera, fecha, filasDe, guardarOrdenes, tokenDe } from "../_shared/dropi.ts";

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const pedidos = (q.get("pais") || "").toUpperCase().split(",").filter(Boolean);
  const paises = Object.values(PAISES_DROPI).filter((c) => pedidos.length ? pedidos.includes(c.codigo) : !!tokenDe(c));
  if (!paises.length) return Response.json({ error: "No hay ningún país de Dropi con token guardado (DROPI_EC_TOKEN, DROPI_CL_TOKEN…)" }, { status: 400 });
  const resultado: Record<string, unknown> = {};
  for (const c of paises) {
    try {
      if (q.get("prueba")) {
        const sin = await fetch(`${c.api}/integrations/helpers/validateToken`);
        let con: unknown = "no hay token guardado", campos: unknown = null, estados: unknown = null;
        if (tokenDe(c)) {
          con = await dropi(c, "helpers/validateToken").then(() => "válido").catch((e) => String(e.message));
          const filas = filasDe(await dropi(c, "orders/myorders?per_page=20&page=1").catch(() => null));
          campos = filas[0] ? Object.keys(filas[0]) : "sin órdenes todavía";
          estados = [...new Set(filas.map((o) => o.status))];
        }
        resultado[c.codigo] = { sin_token: sin.status, con_token: con, campos_de_una_orden: campos, estados_vistos: estados };
        continue;
      }
      const n = Number(q.get("dias") || 15);
      const limite = new Date(Date.now() - n * 864e5).toISOString();
      const ordenes: any[] = [];
      for (let p = 1; p < 300; p++) {
        const filas = filasDe(await dropi(c, `orders/myorders?per_page=100&page=${p}`));
        ordenes.push(...filas);
        // Dropi lista de la más nueva a la más vieja: se para al pasar la fecha pedida.
        const vieja = filas.map((o) => fecha(o.created_at)).filter(Boolean).sort()[0];
        if (filas.length < 100 || (vieja && vieja < limite)) break;
        await espera(600);
      }
      const conv = ordenes.filter((o) => !fecha(o.created_at) || o.created_at >= limite || fecha(o.updated_at)! >= limite)
        .map((o) => convertir(c, o)).filter((x): x is NonNullable<typeof x> => !!x);
      resultado[c.codigo] = { ordenes_leidas: ordenes.length, ...(await guardarOrdenes(conv, "sincronización Dropi")) };
    } catch (e) { resultado[c.codigo] = { error: String((e as Error).message) }; }
  }
  return Response.json({ ok: true, ...resultado });
});
