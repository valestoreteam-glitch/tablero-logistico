import { NextResponse } from "next/server";
import { mismaClave, sello } from "@/lib/acceso";
import { sinBase } from "@/lib/base-servidor";
import { COOKIE, DURA, entrarCon, listas, normalizar, sesionDe } from "@/lib/cuentas";
import { coincideHuella } from "@/lib/huella";

export const runtime = "nodejs";

const GALLETA = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" } as const;

export async function POST(req: Request) {
  const huella = process.env.TABLERO_CLAVE_HASH?.trim();
  const clave = process.env.TABLERO_CLAVE;
  if (!huella && !clave) return NextResponse.json({ ok: false, falta: true }, { status: 503 });
  const cuerpo = (await req.json().catch(() => null)) as { clave?: string } | null;
  const escrita = String(cuerpo?.clave ?? "");
  const selloDe = huella || clave || "";
  const entra = Boolean(escrita) && (huella ? await coincideHuella(escrita, huella) : await mismaClave(escrita, clave as string));
  if (entra) {
    const res = NextResponse.json({ ok: true, destino: "/" });
    res.cookies.set("vale_acceso", await sello(selloDe), { ...GALLETA, maxAge: DURA });
    return res;
  }
  // Clave personal de una cuenta: solo abre «Mi operación», con lo de esa persona.
  const personal = normalizar(escrita);
  if (!personal || !listas()) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const cuenta = await entrarCon(personal);
    if (!cuenta) return NextResponse.json({ ok: false }, { status: 401 });
    const res = NextResponse.json({ ok: true, destino: "/mi-operacion" });
    res.cookies.set(COOKIE, sesionDe(cuenta), { ...GALLETA, maxAge: DURA });
    return res;
  } catch (e) { return sinBase(e); }
}

/** Salir de la cuenta personal. */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { ...GALLETA, maxAge: 0 });
  return res;
}
