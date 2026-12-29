import { baseAvisos } from "@/lib/avisos-servidor";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ nombre: string }> }) {
  const { nombre } = await params;
  const base = baseAvisos();
  if (!base || !/^[0-9a-f-]{36}\.jpg$/.test(nombre)) return new Response(null, { status: 404 });
  const { data, error } = await base.storage.from("avisos").download(nombre);
  if (error || !data) return new Response(null, { status: 404 });
  return new Response(await data.arrayBuffer(), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=31536000, immutable" },
  });
}
