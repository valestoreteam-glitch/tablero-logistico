import { NextResponse } from "next/server";
import { esPaisEffi, leerAvisos, PAGINAS_EFFI, type RespuestaAvisos } from "@/lib/effi-avisos";

export const dynamic = "force-dynamic";
const CADA = 15 * 60 * 1000;
// Memoria propia en vez de la caché de Next: esa entrega primero la copia vencida, aunque sea de hace días.
const memoria = new Map<string, RespuestaAvisos>();

/** Avisos de Effi al día. Se relee cada 15 minutos; si Effi no responde se dice, sin mostrar avisos viejos como si fueran de hoy. */
export async function GET(_: Request, { params }: { params: Promise<{ pais: string }> }) {
  const { pais } = await params;
  if (!esPaisEffi(pais)) return NextResponse.json({ error: "Effi no publica novedades de ese país" }, { status: 404 });
  const { slug, url } = PAGINAS_EFFI[pais];
  const guardado = memoria.get(pais);
  if (guardado && Date.now() - Date.parse(guardado.leido) < CADA) return NextResponse.json(guardado);
  try {
    const r = await fetch(`https://www.efficommerce.com/wp-json/wp/v2/pages?slug=${slug}&_fields=content`, { cache: "no-store", signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error(`Effi respondió ${r.status}`);
    const paginas = (await r.json()) as { content?: { rendered?: string } }[];
    const transportadoras = leerAvisos(paginas[0]?.content?.rendered ?? "");
    if (!transportadoras.length) throw new Error("La página de Effi cambió de forma");
    const respuesta: RespuestaAvisos = { leido: new Date().toISOString(), url, transportadoras };
    memoria.set(pais, respuesta);
    return NextResponse.json(respuesta);
  } catch (e) {
    console.error("avisos-effi", pais, e);
    return NextResponse.json({ error: "Effi no respondió", url }, { status: 502 });
  }
}
