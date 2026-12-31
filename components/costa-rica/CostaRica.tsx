"use client";

import { Lados, useLado } from "@/components/pais/lados";
import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DICCIONARIOS_CR } from "@/lib/diccionarios-effi";
import { DROP_CR, EFFI_CR, leerDireccionCR } from "@/lib/costa-rica";

const COMUN = {
  id: "costa-rica", nombre: "Costa Rica", moneda: "colones (₡)",
  leer: leerDireccionCR,
  lugar: ["cantón", "cantones"], division: "provincia",
  ejemploDireccion: "200 m norte de la iglesia, San Rafael, Escazú, San José",
  ejemploNovedad: "Moovin: cliente no contesta",
  sector: { re: /\b(distrito|barrio|urbanizacion|residencial|condominio|sector|calle|avenida|iglesia|escuela|parque|metros|m|mts|km)\b/, txt: "una seña con la distancia en metros" },
  numeroTxt: "el número de casa o la distancia en metros",
  palabras: [["barrio [barrio], [ciudad]", "[distrito y barrio], [cantón]"], ["con barrio y ciudad", "con distrito y barrio y cantón"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
  diccionarios: DICCIONARIOS_CR,
} satisfies Partial<ConfigPais>;

const COSTOS_DROP: [string, string][] = [["Recaudo", "4 %"]];
const FALTA_DROP: [string, string][] = [
  ["Flete por cantón y peso", "con el cotizador de Drop o su asesor"],
  ["Cuánto cobra un pedido devuelto", "con el asesor de Drop"],
  ["Retiro del dinero: costo y tiempo", "con una captura de la pantalla de retiros de Drop en Costa Rica"],
];
const LADOS = ["effi", "drop"] as const;

/** Cada plataforma va completa en su lado, con sus propios costos y transportadoras. */
export function CostaRica({ inicial }: { inicial?: string }) {
  const [lado, elegir] = useLado(LADOS, inicial);
  const pestanas = <Lados lados={LADOS} lado={lado} elegir={elegir} />;
  if (lado === "drop") return <PaginaPais key="drop" c={{ ...COMUN, ...DROP_CR, diccionarios: [], pestanas, plataforma: "Drop", con: "drop", costos: COSTOS_DROP, costosCon: "Drop", falta: FALTA_DROP }} />;
  return <PaginaPais key="effi" c={{ ...COMUN, ...EFFI_CR, pestanas, plataforma: "Effi", con: "effi", effi: "costa-rica" }} />;
}
