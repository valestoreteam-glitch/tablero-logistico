import "server-only";
import { createHash } from "node:crypto";

/**
 * Lectura de la base desde el servidor. El navegador nunca recibe la llave ni la dirección de la base:
 * pide /api/datos o /api/movimientos, y esas rutas solo responden a quien ya entró con la clave (middleware.ts).
 *
 * SUPABASE_SERVICE_KEY es secreta y va en Vercel, sin el prefijo NEXT_PUBLIC_.
 * Mientras no exista se usa la llave pública, para que el tablero no se apague antes de cerrar la base
 * con supabase/cerrar-lectura-publica.sql.
 */
const URL_BASE = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://mfkektmovjcbdohyjbfk.supabase.co";
const LLAVE = process.env.SUPABASE_SERVICE_KEY?.trim() || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_QFfQYuFFd4SFWnGPueYkLA_q3iSdrex";

const PAGINA = 1000;

/** Filas de una consulta como texto JSON, sin interpretarlas: así responder cuesta muy poco. */
async function pedir(consulta: string, desde: number, cuantas: number): Promise<{ filas: string; recibidas: number }> {
  const cabeceras: Record<string, string> = { apikey: LLAVE };
  if (LLAVE.startsWith("eyJ")) cabeceras.Authorization = `Bearer ${LLAVE}`;
  const r = await fetch(`${URL_BASE}/rest/v1/${consulta}&offset=${desde}&limit=${cuantas}`, { headers: cabeceras, cache: "no-store" });
  if (!r.ok) throw new Error(`base ${r.status}`);
  const rango = /^(\d+)-(\d+)\//.exec(r.headers.get("content-range") ?? "");
  const texto = (await r.text()).trim();
  return { filas: texto.slice(1, -1), recibidas: rango ? Number(rango[2]) - Number(rango[1]) + 1 : 0 };
}

export async function leerTabla(tabla: string, columnas: string, orden: string, tope = 20000): Promise<string> {
  const partes: string[] = [];
  for (let desde = 0; desde < tope; desde += PAGINA) {
    const cuantas = Math.min(PAGINA, tope - desde);
    const { filas, recibidas } = await pedir(`${tabla}?select=${columnas}&order=${orden}`, desde, cuantas);
    if (filas.trim()) partes.push(filas);
    if (recibidas < cuantas) break;
  }
  return `[${partes.join(",")}]`;
}

/** Responde los datos con su versión; si el navegador ya tiene esa versión, solo dice que nada cambió. */
export function responder(req: Request, datos: string): Response {
  const version = createHash("sha1").update(datos).digest("hex");
  const igual = new URL(req.url).searchParams.get("v") === version;
  return new Response(igual ? '{"igual":true}' : `{"version":"${version}","datos":${datos}}`, {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}

export function sinBase(e: unknown): Response {
  console.error("No se pudo leer la base:", e instanceof Error ? e.message : e);
  return Response.json({ error: "sin_base" }, { status: 502, headers: { "Cache-Control": "no-store" } });
}
