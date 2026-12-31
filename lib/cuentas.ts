import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { base, SECRETO } from "@/lib/base-servidor";

/**
 * Cuentas de prueba para otras personas. Cada una entra con una clave personal larga que crea el servidor,
 * así que no hay correos ni contraseñas que recordar. Sus datos van en tablas aparte de los pedidos propios.
 */
export type Cuenta = { id: string; nombre: string; clave_sha: string; activa: boolean };

export const COOKIE = "vale_cuenta";
export const DURA = 60 * 60 * 24 * 30;
export const listas = () => Boolean(SECRETO);
export const huellaDe = (t: string) => createHash("sha256").update(t).digest("hex");

const LETRAS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sin 0, O, 1, I ni L, que se confunden
/** VT-XXXX-XXXX-XXXX-XXXX: unos 79 bits al azar, imposible de adivinar probando. */
export const claveNueva = () => `VT-${Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => LETRAS[randomInt(LETRAS.length)]).join("")).join("-")}`;
/** Acepta la clave en minúsculas o sin guiones. null = no es una clave personal. */
export function normalizar(escrita: string): string | null {
  const s = escrita.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^VT[A-Z0-9]{16}$/.test(s) ? `VT-${s.slice(2).match(/.{4}/g)!.join("-")}` : null;
}

const derivar = (uso: string) => createHash("sha256").update(`vale-cuentas:${uso}:${SECRETO}`).digest();

export function cifrar(texto: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", derivar("llaves"), iv);
  const datos = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), datos].map((b) => b.toString("base64url")).join(".");
}
export function descifrar(guardado: string): string {
  const [iv, sello, datos] = guardado.split(".").map((x) => Buffer.from(x, "base64url"));
  const d = createDecipheriv("aes-256-gcm", derivar("llaves"), iv);
  d.setAuthTag(sello);
  return Buffer.concat([d.update(datos), d.final()]).toString("utf8");
}

const firmar = (t: string) => createHmac("sha256", derivar("sesion")).update(t).digest("base64url");
// La sesión lleva parte de la huella de la clave: al cambiar la clave, las sesiones abiertas dejan de servir.
export function sesionDe(c: Cuenta): string {
  const t = `${c.id}.${Math.floor(Date.now() / 1000) + DURA}.${c.clave_sha.slice(0, 16)}`;
  return `${t}.${firmar(t)}`;
}

/** La cuenta de quien pide, o null. Se revisa en la base cada vez: quitar el acceso corta al instante. */
export async function cuentaDe(req: Request): Promise<Cuenta | null> {
  if (!SECRETO) return null;
  const galleta = (req.headers.get("cookie") ?? "").split(/;\s*/).find((x) => x.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? "";
  const partes = galleta.split(".");
  if (partes.length !== 4) return null;
  const [id, vence, huella, firma] = partes;
  const a = Buffer.from(firma), b = Buffer.from(firmar(`${id}.${vence}.${huella}`));
  if (a.length !== b.length || !timingSafeEqual(a, b) || Number(vence) < Date.now() / 1000) return null;
  const [c] = await base<Cuenta[]>("GET", `cuentas?id=eq.${id}&activa=is.true&select=id,nombre,clave_sha,activa`);
  return c && c.clave_sha.startsWith(huella) ? c : null;
}

export async function entrarCon(clave: string): Promise<Cuenta | null> {
  const [c] = await base<Cuenta[]>("PATCH", `cuentas?clave_sha=eq.${huellaDe(clave)}&activa=is.true&select=id,nombre,clave_sha,activa`,
    { ultimo_ingreso: new Date().toISOString() }, "return=representation");
  return c ?? null;
}
