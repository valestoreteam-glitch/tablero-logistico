import "server-only";
import { base } from "@/lib/base-servidor";
import type { Conexion, EstadoCuenta } from "@/lib/conectores";
import { descifrar, type Cuenta } from "@/lib/cuentas";
import { ErrorPlataforma, leerConLlave, type Guia } from "@/lib/leer-plataformas";

export type FilaConexion = { id: string; plataforma: string; pais: string; tipo: "llave" | "aviso"; secreto: string; revisada_en: string | null; error: string | null };
const COLUMNAS = "id,plataforma,pais,tipo,secreto,revisada_en,error";
const CADA_MIN = 10;

export async function anotar(cuenta: string, plataforma: string, pais: string, guias: Guia[]) {
  for (let i = 0; i < guias.length; i += 500)
    await base("POST", "rpc/anotar_guias", { p_cuenta: cuenta, p_plataforma: plataforma, p_pais: pais, p_filas: guias.slice(i, i + 500) });
}

export async function estadoDeCuenta(c: Cuenta, origen: string): Promise<EstadoCuenta> {
  const [filas, conexiones] = await Promise.all([
    base<{ mes: string; pais: string; plataforma: string; despachadas: number; entregadas: number; devueltas: number }[]>("POST", "rpc/resumen_cuenta", { p_cuenta: c.id }),
    base<FilaConexion[]>("GET", `cuenta_conexiones?cuenta_id=eq.${c.id}&select=${COLUMNAS}&order=creada_en`),
  ]);
  return {
    id: c.id, nombre: c.nombre,
    registros: Object.fromEntries(filas.map((f) => [`${f.mes}|${f.pais}|${f.plataforma}`, { despachadas: f.despachadas, entregadas: f.entregadas, devueltas: f.devueltas }])),
    conexiones: conexiones.map((x): Conexion => {
      let enlace: string | undefined, error = x.error;
      if (x.tipo === "aviso") { try { enlace = `${origen}/api/aviso/${descifrar(x.secreto)}`; } catch { error = "Este enlace ya no sirve. Desconecte y vuelva a conectar."; } }
      return { plataforma: x.plataforma, pais: x.pais, tipo: x.tipo, enlace, revisada: x.revisada_en, error };
    }),
  };
}

/** Vuelve a leer las plataformas con llave que llevan más de diez minutos sin revisarse. */
export async function actualizar(c: Cuenta) {
  const limite = Date.now() + 45000;
  const corte = new Date(Date.now() - CADA_MIN * 60000).toISOString();
  // Marcar y tomar en un solo paso: dos pestañas abiertas no leen lo mismo dos veces.
  const turno = await base<FilaConexion[]>("PATCH", `cuenta_conexiones?cuenta_id=eq.${c.id}&tipo=eq.llave&revisada_en=lt.${corte}&select=${COLUMNAS}`,
    { revisada_en: new Date().toISOString() }, "return=representation");
  await Promise.all(turno.map(async (x) => {
    let error: string | null = null;
    try {
      let llave: string;
      try { llave = descifrar(x.secreto); } catch { throw new ErrorPlataforma("Hay que volver a pegar la llave."); }
      await anotar(c.id, x.plataforma, x.pais, await leerConLlave(x.plataforma, x.pais, llave, 60, limite));
    } catch (e) {
      if (!(e instanceof ErrorPlataforma)) console.error("actualizar", x.plataforma, e instanceof Error ? e.message : e);
      error = e instanceof ErrorPlataforma ? e.message : "No se pudieron guardar las guías. Se sigue intentando solo.";
    }
    if (error !== x.error) await base("PATCH", `cuenta_conexiones?id=eq.${x.id}`, { error });
  }));
}
