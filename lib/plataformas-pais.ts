/**
 * Países y plataformas de cada uno. Va aparte de lib/paises.ts porque también lo usa «Mi operación»,
 * que abre sin clave: aquí no puede haber datos de la operación propia.
 */
export const PLATAFORMAS_PAIS: Record<string, string[]> = {
  Colombia: ["mastershop", "effi", "dropi"],
  Guatemala: ["effi", "drop", "dropi"],
  Honduras: ["drop"],
  Nicaragua: ["drop"],
  "Costa Rica": ["effi", "drop"],
  Perú: ["mastershop"],
  Ecuador: ["effi", "dropi"],
  "República Dominicana": ["effi"],
  Venezuela: ["dropanas"],
  Chile: ["dropi"],
};

export const TODAS_LAS_PLATAFORMAS = ["mastershop", "effi", "dropi", "drop", "dropanas"];

export const plataformasDe = (pais: string | null) => (pais ? PLATAFORMAS_PAIS[pais] ?? [] : TODAS_LAS_PLATAFORMAS);

export const PLATAFORMA: Record<string, { nombre: string; color: string }> = {
  mastershop: { nombre: "Mastershop", color: "#38bdf8" },
  effi: { nombre: "Effi", color: "#f472b6" },
  dropi: { nombre: "Dropi", color: "#fb923c" },
  drop: { nombre: "Drop", color: "#a78bfa" },
  dropanas: { nombre: "DroPanas", color: "#facc15" },
};
