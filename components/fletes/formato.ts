export const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
export const nombreMes = (m: string) => `${MESES[Number(m.slice(5)) - 1].toLowerCase()} de ${m.slice(0, 4)}`;
export const plata = (n: number, moneda: string) => {
  const d = ["US$", "Q", "S/"].includes(moneda) ? 2 : 0;
  return `${n < 0 ? "−" : ""}${moneda === "COP" ? "$" : moneda} ${Math.abs(n).toLocaleString("es-CO", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
};
