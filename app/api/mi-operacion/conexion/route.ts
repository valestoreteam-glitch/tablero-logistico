import { randomBytes } from "node:crypto";
import { base, sinBase } from "@/lib/base-servidor";
import { conectorDe } from "@/lib/conectores";
import { cifrar, cuentaDe, huellaDe } from "@/lib/cuentas";
import { anotar, estadoDeCuenta } from "@/lib/estado-cuenta";
import { ErrorPlataforma, leerConLlave } from "@/lib/leer-plataformas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** POST conecta una plataforma; DELETE la desconecta y borra la llave (las guías que ya llegaron se quedan). */
async function manejar(req: Request) {
  try {
    const c = await cuentaDe(req);
    if (!c) return Response.json({ error: "Su acceso ya no está activo. Entre de nuevo con su clave." }, { status: 401 });
    const d = (await req.json().catch(() => ({}))) as { plataforma?: unknown; pais?: unknown; llave?: unknown };
    const plataforma = String(d.plataforma ?? ""), pais = String(d.pais ?? "");
    const conector = conectorDe(plataforma, pais);
    if (!conector) return Response.json({ error: "Esa plataforma no se puede conectar en este país." }, { status: 400 });
    if (req.method === "DELETE") {
      await base("DELETE", `cuenta_conexiones?cuenta_id=eq.${c.id}&plataforma=eq.${plataforma}&pais=eq.${encodeURIComponent(pais)}`);
    } else {
      const fila: Record<string, unknown> = { cuenta_id: c.id, plataforma, pais, tipo: conector.tipo, error: null, enlace_sha: null, revisada_en: null };
      if (conector.tipo === "llave") {
        const llave = String(d.llave ?? "").trim();
        if (!/^[\x21-\x7e]{10,4000}$/.test(llave)) return Response.json({ error: "Esa llave no parece completa. Cópiela otra vez." }, { status: 400 });
        // Se prueba antes de guardar: una llave mala no queda conectada.
        const guias = await leerConLlave(plataforma, pais, llave, 120, Date.now() + 45000);
        await anotar(c.id, plataforma, pais, guias);
        fila.secreto = cifrar(llave);
        fila.revisada_en = new Date().toISOString();
      } else {
        const enlace = randomBytes(24).toString("base64url");
        fila.secreto = cifrar(enlace);
        fila.enlace_sha = huellaDe(enlace);
      }
      await base("POST", "cuenta_conexiones?on_conflict=cuenta_id,plataforma,pais", [fila], "resolution=merge-duplicates,return=minimal");
    }
    return Response.json(await estadoDeCuenta(c, new URL(req.url).origin), { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    if (e instanceof ErrorPlataforma) return Response.json({ error: e.message }, { status: 422 });
    return sinBase(e);
  }
}
export const POST = manejar;
export const DELETE = manejar;
