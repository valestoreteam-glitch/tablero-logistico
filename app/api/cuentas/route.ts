import { base, sinBase } from "@/lib/base-servidor";
import { claveNueva, huellaDe, listas } from "@/lib/cuentas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID = /^[0-9a-f-]{36}$/;
const sinConfigurar = () => Response.json({ error: "Faltan dos pasos en el servidor: la llave SUPABASE_SERVICE_KEY en Vercel y ejecutar supabase/cuentas.sql." }, { status: 503 });
const listar = async () => Response.json(
  { cuentas: await base("GET", "cuentas?select=id,nombre,activa,creada_en,ultimo_ingreso,cuenta_conexiones(plataforma,pais)&order=creada_en.desc") },
  { headers: { "Cache-Control": "private, no-store" } });

/** Solo llega aquí quien entró con la clave del dueño: lo revisa middleware.ts. */
export async function GET() {
  if (!listas()) return sinConfigurar();
  try { return await listar(); } catch (e) { return sinBase(e); }
}

export async function POST(req: Request) {
  if (!listas()) return sinConfigurar();
  const d = (await req.json().catch(() => ({}))) as { accion?: string; id?: string; nombre?: string };
  try {
    if (d.accion === "crear") {
      const nombre = String(d.nombre ?? "").trim().slice(0, 80);
      if (!nombre) return Response.json({ error: "Escriba el nombre de la persona." }, { status: 400 });
      const clave = claveNueva();
      const [c] = await base<{ id: string }[]>("POST", "cuentas?select=id", [{ nombre, clave_sha: huellaDe(clave) }], "return=representation");
      return Response.json({ id: c.id, nombre, clave });
    }
    if (!ID.test(d.id ?? "")) return Response.json({ error: "Falta la cuenta." }, { status: 400 });
    if (d.accion === "clave") {
      const clave = claveNueva();
      const [c] = await base<{ id: string; nombre: string }[]>("PATCH", `cuentas?id=eq.${d.id}&select=id,nombre`, { clave_sha: huellaDe(clave) }, "return=representation");
      return c ? Response.json({ ...c, clave }) : Response.json({ error: "Esa cuenta ya no existe." }, { status: 404 });
    }
    if (d.accion === "quitar" || d.accion === "devolver") await base("PATCH", `cuentas?id=eq.${d.id}`, { activa: d.accion === "devolver" });
    else if (d.accion === "borrar") await base("DELETE", `cuentas?id=eq.${d.id}`);
    else return Response.json({ error: "No entendí qué hacer." }, { status: 400 });
    return await listar();
  } catch (e) { return sinBase(e); }
}
