const CODIGO: Record<string, string> = { Colombia: "co", Guatemala: "gt", Honduras: "hn", Nicaragua: "ni", "Costa Rica": "cr", "Perú": "pe", Ecuador: "ec", "República Dominicana": "do", Venezuela: "ve", Chile: "cl" };

/** Bandera dibujada. Windows no muestra las banderas de texto: en su lugar pone letras como "CO". */
export function Bandera({ pais, alto = "1em" }: { pais: string; alto?: string }) {
  const c = CODIGO[pais];
  if (!c) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/banderas/${c}.svg`} alt="" aria-hidden style={{ height: alto, width: "auto", aspectRatio: "4 / 3", display: "inline-block", verticalAlign: "-0.12em", borderRadius: 3 }} />;
}
