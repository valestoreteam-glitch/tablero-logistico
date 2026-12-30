// Lo que publica Effi de cada transportadora: cartelera de junio de 2026 (efficommerce.com) y propuestas comerciales en PDF.
export type TransportadoraEffi = {
  nombre: string;
  /** Logo de LOGOS_EFFI, servido por /api/logo. */
  logo: string;
  color: string;
  /** Sin valor: Effi no publica la cifra. */
  devueltos?: string;
  cumplimiento?: string;
  novedades?: { plazo: string; desde: string };
  lineas: string[];
};

export const FECHA_EFFI = "junio de 2026";

const BASE_LOGO = "https://www.efficommerce.com/wp-content/uploads";
export const LOGOS_EFFI: Record<string, string> = {
  ...Object.fromEntries(["coordinadora", "domina", "envia", "tcc", "servientrega", "inter-rapidisimo", "laarcourier", "gintracom", "cargo-expreso"].map((x) => [`effi-${x}`, `${BASE_LOGO}/2025/06/logo-${x}-efficommerce-1.webp`])),
  "effi-red-logistic": `${BASE_LOGO}/2026/08/red-logistic-badge-512.webp`,
};

export const EFFI_PAIS: Record<string, TransportadoraEffi[]> = {
  Colombia: [
    { nombre: "Coordinadora", logo: "effi-coordinadora", color: "#3b82f6", devueltos: "11,31 %", cumplimiento: "87,97 %", novedades: { plazo: "15 días", desde: "Días calendario desde el despacho" }, lineas: ["2 intentos de entrega", "Devuelto: cobra la ida y también el regreso, salvo que pague el seguro de devolución gratis (desde $1.150)"] },
    { nombre: "Servientrega", logo: "effi-servientrega", color: "#34d399", devueltos: "12,21 %", cumplimiento: "86,72 %", lineas: ["2 intentos de entrega", "Devuelto: cobra la ida y el recaudo"] },
    { nombre: "Envía", logo: "effi-envia", color: "#f43f5e", devueltos: "12,67 %", cumplimiento: "95 %", novedades: { plazo: "3 días", desde: "Días hábiles para responder" }, lineas: ["3 intentos de entrega", "Devuelto: cobra solo la ida"] },
    { nombre: "TCC", logo: "effi-tcc", color: "#facc15", devueltos: "15,1 %", cumplimiento: "96,63 %", novedades: { plazo: "5 días", desde: "Días hábiles para responder" }, lineas: ["3 intentos de entrega", "Devuelto: cobra la ida y el recaudo"] },
    { nombre: "Domina", logo: "effi-domina", color: "#818cf8", devueltos: "15,35 %", cumplimiento: "77,36 %", novedades: { plazo: "3 días", desde: "Días hábiles para responder" }, lineas: ["3 intentos de entrega", "Devuelto: cobra solo la ida"] },
    { nombre: "Interrapidísimo", logo: "effi-inter-rapidisimo", color: "#fb923c", devueltos: "17,82 %", cumplimiento: "97,33 %", lineas: ["2 intentos de entrega", "Devuelto: cobra la ida y el recaudo"] },
  ],
  Ecuador: [
    { nombre: "Laarcourier", logo: "effi-laarcourier", color: "#facc15", devueltos: "14,4 %", cumplimiento: "85,53 %", novedades: { plazo: "3 días", desde: "Días hábiles para responder" }, lineas: ["3 intentos de entrega"] },
    { nombre: "Servientrega", logo: "effi-servientrega", color: "#34d399", devueltos: "16,02 %", cumplimiento: "90,78 %", novedades: { plazo: "3 días", desde: "Días hábiles para responder" }, lineas: ["3 intentos de entrega"] },
    { nombre: "Gintracom", logo: "effi-gintracom", color: "#f43f5e", devueltos: "27,2 %", cumplimiento: "97,85 %", novedades: { plazo: "3 días", desde: "Días hábiles para responder" }, lineas: ["3 intentos de entrega"] },
  ],
  "República Dominicana": [{ nombre: "Gintracom", logo: "effi-gintracom", color: "#f43f5e", devueltos: "37,06 %", cumplimiento: "97,73 %", novedades: { plazo: "3 días", desde: "Días hábiles para responder" }, lineas: ["3 intentos de entrega"] }],
  Guatemala: [{ nombre: "Cargo Expreso", logo: "effi-cargo-expreso", color: "#38bdf8", devueltos: "29,9 %", cumplimiento: "73,03 %", novedades: { plazo: "2 días", desde: "Días hábiles para responder" }, lineas: ["3 intentos de entrega"] }],
  // En la página de Effi, Red Logistic sale sin cifras. Los intentos son de su propuesta comercial de septiembre de 2026.
  "Costa Rica": [{ nombre: "Red Logistic", logo: "effi-red-logistic", color: "#f43f5e", lineas: ["3 intentos de entrega"] }],
};
