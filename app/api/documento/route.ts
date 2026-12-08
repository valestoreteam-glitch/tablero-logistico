import { NextResponse, type NextRequest } from "next/server";
import textos from "@/data/documentos-texto.json";

export function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  const texto = (textos as Record<string, string>)[id];
  if (!texto) return NextResponse.json({ id, texto: null }, { status: 404 });
  return NextResponse.json({ id, texto });
}
