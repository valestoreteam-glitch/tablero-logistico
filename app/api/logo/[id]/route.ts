import { LOGOS_EFFI } from "@/lib/effi-datos";
import { plataformaPorId } from "@/lib/plataformas";

export const revalidate = 86400;

/** Sirve el logo oficial de cada plataforma y transportadora desde el mismo dominio del tablero. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const logo = plataformaPorId(id)?.logo ?? (Object.hasOwn(LOGOS_EFFI, id) ? LOGOS_EFFI[id] : undefined);
  if (!logo) return new Response("No existe", { status: 404 });
  try {
    const r = await fetch(logo, { headers: { "User-Agent": "Mozilla/5.0 tablero-logistico" }, next: { revalidate: 86400 } });
    if (!r.ok) return new Response("Sin logo", { status: 502 });
    const cuerpo = await r.arrayBuffer();
    return new Response(cuerpo, {
      headers: {
        "Content-Type": r.headers.get("content-type") ?? "image/png",
        "Cache-Control": "public, max-age=86400, s-maxage=604800",
      },
    });
  } catch {
    return new Response("Sin logo", { status: 502 });
  }
}
