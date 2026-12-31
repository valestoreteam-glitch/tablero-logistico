import { base, SECRETO, sinBase } from "@/lib/base-servidor";
import { huellaDe } from "@/lib/cuentas";
import { anotar } from "@/lib/estado-cuenta";
import { leerAviso } from "@/lib/leer-plataformas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Recibe los avisos de la plataforma de una persona. El enlace, imposible de adivinar, dice de quién son.
 * Del aviso solo se guarda el número del pedido, su día y su estado: ningún dato del cliente.
 */
export async function POST(req: Request, { params }: { params: Promise<{ enlace: string }> }) {
  const { enlace } = await params;
  if (!SECRETO || !/^[\w-]{32}$/.test(enlace)) return Response.json({ error: "no" }, { status: 404 });
  try {
    const [x] = await base<{ id: string; cuenta_id: string; plataforma: string; pais: string }[]>("GET",
      `cuenta_conexiones?enlace_sha=eq.${huellaDe(enlace)}&select=id,cuenta_id,plataforma,pais,cuentas!inner(activa)&cuentas.activa=is.true`);
    if (!x) return Response.json({ error: "no" }, { status: 404 });
    const texto = await req.text();
    if (texto.length > 500_000) return Response.json({ error: "muy grande" }, { status: 413 });
    let cuerpo: unknown;
    try { cuerpo = JSON.parse(texto); } catch { return Response.json({ error: "no es JSON" }, { status: 400 }); }
    const guia = leerAviso(x.plataforma, cuerpo);
    if (guia) await anotar(x.cuenta_id, x.plataforma, x.pais, [guia]);
    await base("PATCH", `cuenta_conexiones?id=eq.${x.id}`, { revisada_en: new Date().toISOString() });
    return Response.json({ ok: true, guardado: Boolean(guia) });
  } catch (e) { return sinBase(e); }
}
/** Algunas plataformas abren el enlace antes de guardarlo. No dice nada de la cuenta. */
export const GET = () => Response.json({ ok: true });
