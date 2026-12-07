export const f1 = (n: number) => n.toFixed(1).replace(".", ",");

export const miles = (n: number) => Math.round(n).toLocaleString("es-CO");

export const sinTilde = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function tituloNombre(nombre: string): string {
  const menores = new Set(["de", "del", "la", "las", "los", "y", "e"]);
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .map((parte, i) => {
      const bajo = parte.toLowerCase();
      if (i > 0 && menores.has(bajo)) return bajo;
      return bajo.charAt(0).toUpperCase() + bajo.slice(1);
    })
    .join(" ");
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function fechaCorta(iso: string | null | undefined): string {
  if (!iso) return "sin fecha";
  const [y, m, d] = iso.slice(0, 10).split("-");
  const mes = MESES[Number(m) - 1];
  if (!mes) return iso;
  return `${Number(d)} ${mes} ${y}`;
}

export function diasEntre(desde: string | null | undefined, hasta: string | null | undefined): number | null {
  if (!desde || !hasta) return null;
  const a = Date.parse(desde);
  const b = Date.parse(hasta);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.max(0, (b - a) / 86400000);
}

const SIMBOLOS: Record<string, string> = {
  COP: "COP",
  GTQ: "Q",
  Q: "Q",
  HNL: "L",
  L: "L",
  NIO: "C$",
  "C$": "C$",
  CRC: "₡",
  "₡": "₡",
  PEN: "S/",
  "S/": "S/",
  USD: "US$",
  dolar: "US$",
  "dólar": "US$",
  DOP: "RD$",
  "RD$": "RD$",
  CLP: "CLP",
  VES: "Bs",
};

export function textoDinero(n: number, moneda: string | null | undefined): string {
  const clave = (moneda ?? "").trim();
  const simbolo = SIMBOLOS[clave] ?? (clave || "moneda sin dato");
  return `${miles(n)} ${simbolo}`;
}

export function horaColombia(fecha = new Date()): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(fecha);
}

export function fechaColombia(fecha = new Date()): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(fecha);
}
