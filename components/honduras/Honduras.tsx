"use client";

import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DATOS_HN, leerDireccionHN, responderHN } from "@/lib/honduras";

const CONFIG: ConfigPais = {
  id: "honduras", nombre: "Honduras", plataforma: "Drop", moneda: "lempiras (L)",
  costos: [
    ["Flete", "US$4,50 a cualquier destino"],
    ["Devolución", "paga solo el flete, sin comisión. Incluye 2 intentos, y un tercero gratis si el cliente lo pide. Promedio para calcular: 30 %"],
    ["Recaudo", "4 %"],
    ["Retiro en cripto", "3,39 % (3 % más el 13 % de esa comisión)"],
    ["Retiro por transferencia", "Drop no cobra; el banco cobra entre US$25 y US$50. Lunes a viernes, en 2 a 3 días hábiles"],
  ],
  transportadoras: DATOS_HN.transportadoras, datos: DATOS_HN, leer: leerDireccionHN, responder: responderHN,
  lugar: ["municipio", "municipios"], division: "departamento",
  ejemploDireccion: "Col. Kennedy, bloque 11 casa 5, Tegucigalpa, Francisco Morazán",
  ejemploNovedad: "CAEX: cliente no se encuentra en casa",
  sector: { re: /\b(aldea|colonia|col|barrio|bo|caserio|residencial(es)?|res|condominios?|sector|lotificacion|bloque|km|kilometro|centro)\b/, txt: "la colonia, barrio o aldea" },
  numeroTxt: "el número de casa o una referencia",
  palabras: [["barrio [barrio], [ciudad]", "[colonia, barrio o aldea], [municipio]"], ["con barrio y ciudad", "con colonia, barrio o aldea y municipio"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
};

export function Honduras() {
  return <PaginaPais c={CONFIG} />;
}
