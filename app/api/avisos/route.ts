import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { MAX_FOTOS, MAX_FOTOS_LETRAS } from "@/lib/avisos";
import { baseAvisos } from "@/lib/avisos-servidor";
import { PAISES } from "@/lib/paises";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLUMNAS = "id,pais,plataforma,transportadora,titulo,texto,fotos,hasta,archivado,creado_en";

const falla = (error: string, status: number) => NextResponse.json({ error }, { status });
const SIN_LLAVE = () => falla("Falta activar los avisos en el servidor.", 503);

function limpio(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function GET() {
  const base = baseAvisos();
  if (!base) return SIN_LLAVE();
  const { data, error } = await base.from("avisos").select(COLUMNAS).order("creado_en", { ascending: false }).limit(200);
  if (error) return falla("No se pudieron leer los avisos.", 502);
  return NextResponse.json({ avisos: data });
}

export async function POST(req: Request) {
  const base = baseAvisos();
  if (!base) return SIN_LLAVE();
  const c = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!c) return falla("No llegó el aviso.", 400);

  const pais = limpio(c.pais, 60);
  const titulo = limpio(c.titulo, 140);
  const texto = limpio(c.texto, 6000);
  const hasta = limpio(c.hasta, 10);
  if (!PAISES.some((p) => p.nombre === pais)) return falla("Elija el país.", 400);
  if (!titulo) return falla("Escriba qué pasa.", 400);
  if (hasta && (!/^\d{4}-\d{2}-\d{2}$/.test(hasta) || Number.isNaN(Date.parse(hasta)))) return falla("La fecha no es válida.", 400);

  const fotos = Array.isArray(c.fotos) ? c.fotos : [];
  if (fotos.length > MAX_FOTOS) return falla(`Máximo ${MAX_FOTOS} fotos por aviso.`, 400);
  if (fotos.reduce((n: number, f) => n + (typeof f === "string" ? f.length : 0), 0) > MAX_FOTOS_LETRAS) return falla("Las fotos pesan demasiado.", 413);
  const cuerpos: Buffer[] = [];
  for (const f of fotos) {
    const datos = typeof f === "string" ? Buffer.from(f, "base64") : null;
    if (!datos || datos[0] !== 0xff || datos[1] !== 0xd8) return falla("Una de las fotos no se pudo leer.", 400);
    cuerpos.push(datos);
  }

  const nombres: string[] = [];
  const deshacer = async () => { if (nombres.length) await base.storage.from("avisos").remove(nombres); };
  for (const datos of cuerpos) {
    const nombre = `${randomUUID()}.jpg`;
    const { error } = await base.storage.from("avisos").upload(nombre, datos, { contentType: "image/jpeg" });
    if (error) {
      await deshacer();
      return falla("No se pudo guardar la foto.", 502);
    }
    nombres.push(nombre);
  }

  const { data, error } = await base
    .from("avisos")
    .insert({
      pais,
      titulo,
      texto: texto || null,
      plataforma: limpio(c.plataforma, 40) || "Dropi",
      transportadora: limpio(c.transportadora, 60) || null,
      hasta: hasta || null,
      fotos: nombres,
    })
    .select(COLUMNAS)
    .single();
  if (error) {
    await deshacer();
    return falla("No se pudo guardar el aviso.", 502);
  }
  return NextResponse.json({ aviso: data }, { status: 201 });
}

/** Quitar un aviso no lo borra: pasa a «Anteriores» y se puede volver a mostrar. */
export async function PATCH(req: Request) {
  const base = baseAvisos();
  if (!base) return SIN_LLAVE();
  const c = (await req.json().catch(() => null)) as { id?: unknown; archivado?: unknown } | null;
  if (typeof c?.id !== "string" || !/^[0-9a-f-]{36}$/.test(c.id) || typeof c.archivado !== "boolean") return falla("Aviso no válido.", 400);
  // Al volver a mostrarlo se quita la fecha: si ya venció, seguiría oculto.
  const cambio = c.archivado ? { archivado: true } : { archivado: false, hasta: null };
  const { error } = await base.from("avisos").update(cambio).eq("id", c.id);
  if (error) return falla("No se pudo cambiar el aviso.", 502);
  return NextResponse.json({ ok: true });
}
