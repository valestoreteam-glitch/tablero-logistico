/**
 * Cómo se conecta cada plataforma a la cuenta de una persona. Lo usan la página y el servidor: aquí no hay secretos.
 * - llave: la persona pega la llave de su cuenta y el tablero lee sus guías.
 * - aviso: el tablero le da un enlace, ella lo pega en su plataforma y cada cambio llega solo desde ese momento.
 */
export type Conector = { tipo: "llave" | "aviso"; paises: string[]; pasos: string };

export const CONECTORES: Record<string, Conector> = {
  effi: { tipo: "llave", paises: ["Colombia", "Guatemala", "Ecuador", "República Dominicana", "Costa Rica"],
    pasos: "En Effi: Administración, Usuarios, Ver más detalles. Copie la llave de API de la cuenta de este país. Vence a los 360 días." },
  dropi: { tipo: "llave", paises: ["Colombia", "Ecuador", "Chile"],
    pasos: "En Dropi: Mis integraciones, Agregar. Copie el token al crearla, porque Dropi lo muestra una sola vez." },
  dropanas: { tipo: "llave", paises: ["Venezuela"],
    pasos: "En DroPanas: Mis integraciones, API REST. Copie la llave de producción, la que empieza por live_sk_." },
  mastershop: { tipo: "aviso", paises: ["Colombia", "Perú"],
    pasos: "En Mastershop: Configuraciones, Herramientas, Webhooks. Cree uno, pegue este enlace y marque todos los eventos de pedidos." },
  drop: { tipo: "aviso", paises: ["Guatemala", "Honduras", "Nicaragua", "Costa Rica"],
    pasos: "En Drop: Configuración, Integraciones, Notificaciones. Pegue este enlace. Drop acepta uno solo: si ya tiene otro, este lo reemplaza." },
};

export const conectorDe = (plataforma: string, pais: string) => {
  const c = Object.hasOwn(CONECTORES, plataforma) ? CONECTORES[plataforma] : undefined;
  return c?.paises.includes(pais) ? c : null;
};

/** Lo que la página sabe de una conexión. Nunca incluye la llave; el enlace solo lo ve su dueño. */
export type Conexion = { plataforma: string; pais: string; tipo: "llave" | "aviso"; enlace?: string; revisada: string | null; error: string | null };
export type EstadoCuenta = { id: string; nombre: string; registros: Record<string, { despachadas: number; entregadas: number; devueltas: number }>; conexiones: Conexion[] };
