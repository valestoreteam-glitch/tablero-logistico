"use client";

import { DropiGuatemala } from "@/components/guatemala/DropiGuatemala";
import { Lados, useLado } from "@/components/pais/lados";
import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DICCIONARIOS_GT } from "@/lib/diccionarios-effi";
import { DROP_GT, EFFI_GT, leerDireccionGT } from "@/lib/guatemala";

const COMUN = {
  id: "guatemala", nombre: "Guatemala", moneda: "quetzales (Q)",
  leer: leerDireccionGT,
  lugar: ["municipio", "municipios"], division: "departamento",
  ejemploDireccion: "4a calle 5-20, zona 1, Mixco, Guatemala",
  sector: { re: /\b(zona|zna|zn|z ?\d+|aldea|colonia|col|barrio|canton|caserio|residencial(es)?|condominio|lotificacion|parcelamiento|finca|sector|comunidad|km|kilometro)\b/, txt: "la zona, colonia o aldea" },
  numeroTxt: "la calle con número o una referencia",
  palabras: [["barrio [barrio], [ciudad]", "[zona, colonia o aldea], [municipio]"], ["con barrio y ciudad", "con zona, colonia o aldea y municipio"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
  diccionarios: DICCIONARIOS_GT,
} satisfies Partial<ConfigPais>;

const FALTA_DROP: [string, string][] = [
  ["Seguro y descuento por volumen", "preguntándole al asesor de Drop"],
  ["Peso y medidas máximas", "preguntándole al asesor de Drop"],
];
const LADOS = ["effi", "dropi", "drop"] as const;

/** Cada plataforma va completa en su lado, con sus propios costos y transportadoras. */
export function Guatemala({ inicial }: { inicial?: string }) {
  const [lado, elegir] = useLado(LADOS, inicial);
  const pestanas = <Lados lados={LADOS} lado={lado} elegir={elegir} />;
  if (lado === "dropi") return <DropiGuatemala pestanas={pestanas} />;
  if (lado === "drop") return <PaginaPais key="drop" c={{ ...COMUN, ...DROP_GT, diccionarios: [], pestanas, plataforma: "Drop", con: "drop", ejemploNovedad: "Forza: el cliente no contesta y no se ubica la dirección", falta: FALTA_DROP }} />;
  return <PaginaPais key="effi" c={{ ...COMUN, ...EFFI_GT, pestanas, plataforma: "Effi", con: "effi", effi: "guatemala", ejemploNovedad: "Cargo Expreso: el cliente no contesta y no se ubica la dirección" }} />;
}
