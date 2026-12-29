export type Aviso = {
  id: string;
  pais: string;
  plataforma: string;
  transportadora: string | null;
  titulo: string;
  texto: string | null;
  fotos: string[];
  hasta: string | null;
  archivado: boolean;
  creado_en: string;
};

export const MAX_FOTOS = 4;
/** El alojamiento rechaza cuerpos de más de 4,5 MB: las fotos juntas no pueden pasar de aquí. */
export const MAX_FOTOS_LETRAS = 4_000_000;

/** Fecha de hoy en Colombia, como AAAA-MM-DD. */
export function hoyColombia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
}

export function vigente(a: Pick<Aviso, "archivado" | "hasta">, hoy = hoyColombia()): boolean {
  return !a.archivado && (!a.hasta || a.hasta >= hoy);
}

/** Texto listo para pegar en un chat con el cliente o con el equipo. */
export function textoParaCompartir(a: Aviso): string {
  const partes = [`*${a.titulo}*`, `${a.pais}${a.transportadora ? ` · ${a.transportadora}` : ""}`];
  if (a.texto) partes.push(a.texto);
  if (a.hasta) partes.push(`Hasta el ${fechaCorta(a.hasta)}.`);
  return partes.join("\n\n");
}

export function fechaCorta(iso: string): string {
  const fecha = iso.length === 10 ? new Date(`${iso}T12:00:00-05:00`) : new Date(iso);
  return new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "long", year: "numeric" }).format(fecha);
}
