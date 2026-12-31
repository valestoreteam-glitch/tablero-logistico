import { NextResponse, type NextRequest } from "next/server";
import { sello } from "@/lib/acceso";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/api/acceso")) return NextResponse.next();
  // «Mi operación» abre sin clave: arranca vacía y guarda en el navegador de cada persona.
  // Sus rutas revisan por su cuenta la clave personal, y las de avisos el enlace secreto. Ninguna lee los pedidos propios.
  if (pathname === "/mi-operacion" || pathname === "/api/mi-operacion" || pathname === "/api/mi-operacion/conexion" || pathname.startsWith("/api/aviso/")) return NextResponse.next();
  const huella = process.env.TABLERO_CLAVE_HASH?.trim();
  const clave = huella || process.env.TABLERO_CLAVE;
  const cookie = req.cookies.get("vale_acceso")?.value;
  const valido = Boolean(clave && cookie && cookie === (await sello(clave)));
  if (pathname.startsWith("/acceso")) {
    if (valido) return NextResponse.redirect(new URL("/", req.url));
    return NextResponse.next();
  }
  if (!valido) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "sin_clave" }, { status: 401 });
    const destino = new URL("/acceso", req.url);
    if (!clave) destino.searchParams.set("falta", "1");
    return NextResponse.redirect(destino);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
