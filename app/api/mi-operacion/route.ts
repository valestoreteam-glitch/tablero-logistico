import { sinBase } from "@/lib/base-servidor";
import { cuentaDe } from "@/lib/cuentas";
import { actualizar, estadoDeCuenta } from "@/lib/estado-cuenta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const privado = { headers: { "Cache-Control": "private, no-store" } };

/** GET: lo que ya hay. POST: además vuelve a leer las plataformas que lo necesiten. Siempre, solo lo de esa cuenta. */
async function responder(req: Request, leer: boolean) {
  try {
    const c = await cuentaDe(req);
    if (!c) return Response.json({ error: "sin_cuenta" }, { status: 401, ...privado });
    if (leer) await actualizar(c);
    return Response.json(await estadoDeCuenta(c, new URL(req.url).origin), privado);
  } catch (e) { return sinBase(e); }
}
export const GET = (req: Request) => responder(req, false);
export const POST = (req: Request) => responder(req, true);
