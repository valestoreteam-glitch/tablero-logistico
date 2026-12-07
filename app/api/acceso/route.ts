import { NextResponse } from "next/server";
import { mismaClave, sello } from "@/lib/acceso";
import { coincideHuella } from "@/lib/huella";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const huella = process.env.TABLERO_CLAVE_HASH?.trim();
  const clave = process.env.TABLERO_CLAVE;
  if (!huella && !clave) return NextResponse.json({ ok: false, falta: true }, { status: 503 });
  const cuerpo = (await req.json().catch(() => null)) as { clave?: string } | null;
  const escrita = cuerpo?.clave ?? "";
  const selloDe = huella || clave || "";
  const entra = Boolean(escrita) && (huella ? await coincideHuella(escrita, huella) : await mismaClave(escrita, clave as string));
  if (!entra) return NextResponse.json({ ok: false }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("vale_acceso", await sello(selloDe), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
