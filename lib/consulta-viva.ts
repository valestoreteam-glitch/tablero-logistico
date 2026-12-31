/** Cada cuánto vuelve a preguntar el tablero mientras la pestaña está a la vista. */
export const CADA_MS = 20000;

/**
 * Pregunta a una ruta del tablero al abrir, cada 20 segundos y al volver a la pestaña.
 * `alLlegar` solo corre cuando los datos cambiaron. Devuelve la función que la detiene.
 */
export function consultaViva<T>(ruta: string, alLlegar: (datos: T) => void, alFallar: () => void): () => void {
  let vivo = true;
  let ocupado = false;
  let version = "";
  const preguntar = async () => {
    if (!vivo || ocupado || document.hidden) return;
    ocupado = true;
    try {
      const r = await fetch(version ? `${ruta}?v=${version}` : ruta, { cache: "no-store" });
      // Si la clave venció, el tablero manda a /acceso y aquí llega una página, no datos.
      if (r.redirected || !r.ok) throw new Error(`respuesta ${r.status}`);
      const c = (await r.json()) as { igual?: true; version?: string; datos?: T };
      if (!vivo || c.igual) return;
      alLlegar(c.datos as T);
      version = c.version ?? "";
    } catch {
      version = "";
      if (vivo) alFallar();
    } finally {
      ocupado = false;
    }
  };
  void preguntar();
  const reloj = window.setInterval(() => void preguntar(), CADA_MS);
  const alVolver = () => void preguntar();
  document.addEventListener("visibilitychange", alVolver);
  return () => {
    vivo = false;
    window.clearInterval(reloj);
    document.removeEventListener("visibilitychange", alVolver);
  };
}
