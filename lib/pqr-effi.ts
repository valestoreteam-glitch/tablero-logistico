// Políticas de reclamos (PQR) y cartelera de transportadoras que publica Effi, leídas el 29 de diciembre de 2026.
// Solo sirven para guías creadas en Effi: las de otras plataformas se reclaman en su plataforma.
import type { PaisEffi } from "@/lib/effi-avisos";

export type Caso = "sin-ingreso" | "perdida" | "averia" | "trocado" | "saqueo" | "flete" | "devolucion" | "entrega";
export type Plazo = { n: number; u: "horas" | "habiles" | "dias" };
export type Reclamo = {
  transportadora: string;
  /** Guía sin movimiento o perdida, desde que se generó. */
  perdida: Plazo; averia: Plazo; trocado: Plazo; saqueo: Plazo;
  flete: Plazo | null; devolucion: Plazo; entrega: Plazo | null;
  /** Casos en que piden la relación de despacho. */
  despacho: Caso[];
  /** Factura cuando el robo es de una parte del pedido. */
  factura: boolean;
  paga: string; extra?: string;
};
export type Cartel = { transportadora: string; devuelve: number; aTiempo: number; siniestros: number; intentos: number; novedad: string; mejor: string; peor: string; redirige: string; oficinas: number };

const h = (n: number): Plazo => ({ n, u: "horas" }), hab = (n: number): Plazo => ({ n, u: "habiles" }), d = (n: number): Plazo => ({ n, u: "dias" });
const TODAS: Caso[] = ["sin-ingreso", "perdida"], SOLO: Caso[] = ["sin-ingreso"];
const VALOR = "Pagan el valor declarado en la guía.";
const SIN_FLETE = "Effi dice que esta transportadora no reconoce el flete.";

export const RECLAMOS: Record<PaisEffi, Reclamo[]> = {
  colombia: [
    { transportadora: "Envía", perdida: hab(15), averia: h(24), trocado: h(24), saqueo: h(24), flete: d(10), devolucion: d(10), entrega: d(5), despacho: TODAS, factura: false, paga: VALOR },
    { transportadora: "Interrapidísimo", perdida: d(10), averia: h(36), trocado: h(36), saqueo: h(36), flete: d(10), devolucion: d(10), entrega: d(5), despacho: TODAS, factura: true, paga: VALOR },
    { transportadora: "Coordinadora", perdida: hab(15), averia: h(24), trocado: h(24), saqueo: h(24), flete: null, devolucion: d(10), entrega: d(5), despacho: TODAS, factura: true, paga: VALOR, extra: "Para guías quietas o perdidas también piden la tirilla de recolección." },
    { transportadora: "Domina", perdida: hab(15), averia: h(24), trocado: h(24), saqueo: h(24), flete: d(10), devolucion: d(10), entrega: d(5), despacho: TODAS, factura: true, paga: VALOR },
    { transportadora: "Servientrega", perdida: hab(15), averia: h(24), trocado: h(24), saqueo: h(24), flete: null, devolucion: d(10), entrega: d(5), despacho: SOLO, factura: true, paga: VALOR, extra: "Si el recaudo pasa de $200.000, piden la remisión de venta." },
    { transportadora: "TCC", perdida: d(10), averia: h(48), trocado: h(48), saqueo: h(48), flete: null, devolucion: d(10), entrega: d(5), despacho: TODAS, factura: false, paga: VALOR },
  ],
  ecuador: [
    { transportadora: "Laarcourier", perdida: hab(15), averia: h(48), trocado: h(48), saqueo: h(48), flete: d(10), devolucion: d(8), entrega: null, despacho: SOLO, factura: true, paga: "Las políticas dicen que pagan el valor declarado; la cartelera de Effi dice que descuentan 10 % desde US$30. Confírmelo con el asesor." },
    { transportadora: "Servientrega", perdida: hab(15), averia: d(5), trocado: d(5), saqueo: d(5), flete: d(10), devolucion: d(30), entrega: null, despacho: SOLO, factura: false, paga: "Pagan el valor declarado menos 10 %.", extra: "Si el recaudo pasa de US$30, sin factura electrónica solo reconocen US$30. En hurtos también piden facturas." },
    { transportadora: "Gintracom", perdida: hab(15), averia: d(5), trocado: h(24), saqueo: h(24), flete: d(10), devolucion: d(10), entrega: null, despacho: SOLO, factura: true, paga: "Pagan el 100 % del valor declarado. Si fue mala gestión, solo el flete." },
  ],
  "republica-dominicana": [
    { transportadora: "Gintracom", perdida: hab(15), averia: d(5), trocado: h(24), saqueo: h(24), flete: d(10), devolucion: d(10), entrega: null, despacho: SOLO, factura: true, paga: "Las políticas dicen que pagan el 100 % del valor declarado; la cartelera de Effi habla de 80 % y 30 %. Confírmelo con el asesor." },
  ],
  guatemala: [{ transportadora: "Cargo Expreso (CAEX)", perdida: hab(15), averia: h(24), trocado: h(24), saqueo: h(24), flete: d(10), devolucion: d(30), entrega: null, despacho: TODAS, factura: true, paga: VALOR }],
  "costa-rica": [{ transportadora: "Red Logistic", perdida: hab(15), averia: h(24), trocado: h(24), saqueo: h(24), flete: d(10), devolucion: d(10), entrega: null, despacho: TODAS, factura: true, paga: VALOR }],
};

export const CASOS: { id: Caso; nombre: string; desde: string; pruebas: string[]; pide: string }[] = [
  { id: "sin-ingreso", nombre: "Guía que nunca entró", desde: "Día en que se generó la guía", pruebas: ["Lista de lo que iba en el paquete"], pide: "la búsqueda del paquete y, si no aparece, la indemnización" },
  { id: "perdida", nombre: "Guía quieta o perdida", desde: "Día en que se generó la guía", pruebas: ["Lista de lo que iba en el paquete"], pide: "la búsqueda del paquete y, si no aparece, la indemnización" },
  { id: "averia", nombre: "Llegó dañado", desde: "Día en que recibieron el paquete", pruebas: ["Foto del empaque", "Foto del producto dañado", "Lista de lo que iba en el paquete"], pide: "la indemnización" },
  { id: "trocado", nombre: "Llegó otro producto", desde: "Día en que recibieron el paquete", pruebas: ["Foto de lo que llegó", "Foto del empaque con el número de guía", "Foto de lo que debía llegar", "Lista de lo que iba en el paquete"], pide: "la corrección o la indemnización" },
  { id: "saqueo", nombre: "Llegó abierto o incompleto", desde: "Día en que recibieron el paquete", pruebas: ["Foto del empaque", "Foto de lo que llegó", "Foto de lo que debía llegar", "Lista de lo que iba en el paquete"], pide: "la indemnización" },
  { id: "flete", nombre: "Mal servicio: reclamar el flete", desde: "Día en que se cerró la guía", pruebas: ["Explicación clara de qué hizo mal la transportadora"], pide: "la devolución del flete" },
  { id: "devolucion", nombre: "Devolución que no me llegó", desde: "Día en que figura recibida la devolución", pruebas: ["Decir que no reconoce la firma de quien recibió", "Lista de lo que iba en el paquete"], pide: "la prueba de entrega de la devolución o la indemnización" },
  { id: "entrega", nombre: "Dice entregado y el cliente no lo tiene", desde: "Día en que figura entregado", pruebas: ["Decir que el cliente no reconoce la firma de quien recibió", "Lista de lo que iba en el paquete"], pide: "la prueba de entrega o la indemnización" },
];

export const plazoDe = (r: Reclamo, c: Caso): Plazo | null => (c === "sin-ingreso" ? r.perdida : r[c]);
export const plazoTxt = (p: Plazo) => (p.u === "horas" ? `${p.n} horas` : p.u === "habiles" ? `${p.n} días hábiles` : `${p.n} días`);
export const sinPlazoTxt = (c: Caso) => (c === "flete" ? SIN_FLETE : "Effi no publica el plazo para este caso: avise al asesor el mismo día.");

/** Pruebas que hay que juntar para este caso con esta transportadora. */
export function pruebasDe(r: Reclamo, c: Caso): string[] {
  const p = [...(CASOS.find((x) => x.id === c)?.pruebas ?? [])];
  if (r.despacho.includes(c)) p.push("Relación de despacho (la planilla de lo entregado a la transportadora)");
  if (c === "saqueo" && r.factura) p.push("Si faltó solo una parte: factura con lo que faltó subrayado");
  return p;
}

/** Último día para reclamar. No descuenta festivos, así que nunca da una fecha más tarde que la real. */
export function ultimoDia(desde: string, p: Plazo): Date | null {
  const f = new Date(`${desde}T12:00:00`);
  if (Number.isNaN(f.getTime())) return null;
  if (p.u !== "habiles") f.setDate(f.getDate() + (p.u === "horas" ? Math.floor(p.n / 24) : p.n));
  else for (let n = p.n; n > 0;) { f.setDate(f.getDate() + 1); if (f.getDay() % 6) n--; }
  return f;
}

/** Cartelera de Effi del mes de junio. Son datos de todos los clientes de Effi, con y sin recaudo. */
export const CARTELERA: Partial<Record<PaisEffi, Cartel[]>> = {
  colombia: [
    { transportadora: "Coordinadora", devuelve: 11.31, aTiempo: 87.97, siniestros: 0.09, intentos: 2, novedad: "15 días calendario desde el despacho", mejor: "Sucre, Cesar y Eje Cafetero", peor: "Bolívar, Valle del Cauca y Chocó", redirige: "Sí, gratis, si la ciudad es de la misma terminal", oficinas: 222 },
    { transportadora: "Servientrega", devuelve: 12.21, aTiempo: 86.72, siniestros: 0, intentos: 2, novedad: "la transportadora llama al cliente", mejor: "Nariño, Chocó, Tolima y La Guajira", peor: "Putumayo, Magdalena, Risaralda y Antioquia", redirige: "Sí, gratis, en la misma ciudad", oficinas: 965 },
    { transportadora: "Envía", devuelve: 12.67, aTiempo: 95, siniestros: 0.05, intentos: 3, novedad: "3 días hábiles", mejor: "Eje Cafetero, Tolima y Nariño", peor: "Atlántico, Medellín y Valle del Cauca", redirige: "No", oficinas: 148 },
    { transportadora: "TCC", devuelve: 15.1, aTiempo: 96.63, siniestros: 0.07, intentos: 3, novedad: "5 días hábiles", mejor: "Santander y Valle del Cauca", peor: "Nariño y Bolívar (Tolima sale en las dos listas de Effi)", redirige: "Sí, gratis, al mismo cliente y en la misma ciudad", oficinas: 12 },
    { transportadora: "Domina", devuelve: 15.35, aTiempo: 77.36, siniestros: 0.09, intentos: 3, novedad: "3 días hábiles", mejor: "Bogotá, Antioquia y Meta", peor: "Sucre, Tolima y Bolívar", redirige: "Sí, gratis, al mismo cliente y en la misma ciudad", oficinas: 23 },
    { transportadora: "Interrapidísimo", devuelve: 17.82, aTiempo: 97.33, siniestros: 0.3, intentos: 2, novedad: "la transportadora llama al cliente; si lo rechaza, lo devuelve de una vez", mejor: "Nariño, Norte de Santander y Meta", peor: "Valle del Cauca, Córdoba y Bolívar", redirige: "No", oficinas: 871 },
  ],
  ecuador: [
    { transportadora: "Laarcourier", devuelve: 14.4, aTiempo: 85.53, siniestros: 0.03, intentos: 3, novedad: "3 días hábiles", mejor: "Bahía de Caráquez, Chaco y Macas", peor: "Pedernales, Naranjal y Atuntaqui", redirige: "Sí, en la misma ciudad y al mismo cliente", oficinas: 86 },
    { transportadora: "Servientrega", devuelve: 16.02, aTiempo: 90.78, siniestros: 0.02, intentos: 3, novedad: "3 días hábiles", mejor: "Cañar, Bolívar y Esmeraldas", peor: "Carchi, Loja y Morona Santiago", redirige: "Sí, a cualquier provincia, una vez y al mismo cliente", oficinas: 601 },
    { transportadora: "Gintracom", devuelve: 27.2, aTiempo: 97.85, siniestros: 0, intentos: 3, novedad: "3 días hábiles", mejor: "Loja, Guayas y Cotopaxi", peor: "El Oro, Sucumbíos y Manabí", redirige: "Sí, en la misma ciudad y al mismo cliente", oficinas: 2 },
  ],
  "republica-dominicana": [{ transportadora: "Gintracom", devuelve: 37.06, aTiempo: 97.73, siniestros: 0.01, intentos: 3, novedad: "3 días hábiles", mejor: "Sánchez, Pedernales y Sabaneta", peor: "Las Terrenas, Santiago de los Caballeros y Sabana Yegua", redirige: "No", oficinas: 1 }],
  guatemala: [{ transportadora: "Cargo Expreso (CAEX)", devuelve: 29.9, aTiempo: 73.03, siniestros: 1.25, intentos: 3, novedad: "2 días hábiles", mejor: "Chimaltenango, Zacapa y Retalhuleu", peor: "Huehuetenango, Sacatepéquez y Baja Verapaz", redirige: "No", oficinas: 88 }],
};

/** Hoja de Effi donde se busca el reclamo por número de guía. */
export const consultaPqr = (p: PaisEffi) => p === "colombia"
  ? "https://docs.google.com/spreadsheets/d/1ktGGGzeYRQEUvFjeCBmY4iqJXb9RCsBBfg_WSQcxIU0/edit?gid=1387409996"
  : "https://docs.google.com/spreadsheets/d/1l3oxxC-2Bc0hyxzX_re7KzpNPRHdfvekqB8oym37Mrs/edit?gid=1387409996";
