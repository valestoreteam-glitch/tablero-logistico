"use client";

import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DICCIONARIOS_RD } from "@/lib/diccionarios-effi";
import { DATOS_RD, leerDireccionRD, responderRD, SECTOR_RD } from "@/lib/republica-dominicana";

const CONFIG: ConfigPais = {
  id: "republica-dominicana", nombre: "República Dominicana", plataforma: "Effi", con: "effi", moneda: "pesos dominicanos (RD$)",
  transportadoras: DATOS_RD.transportadoras, datos: DATOS_RD, leer: leerDireccionRD, responder: responderRD,
  lugar: ["ciudad", "ciudades"], division: "provincia",
  ejemploDireccion: "Calle Duarte 45, Los Mina, Santo Domingo Este",
  ejemploNovedad: "Gintracom: cliente no contesta el teléfono",
  sector: { re: SECTOR_RD, txt: "el sector o ensanche" },
  numeroTxt: "la calle con número o una referencia",
  sinTxt: "Si está bien escrito y no aparece, Gintracom no lo tiene en su lista.",
  palabras: [["barrio [barrio], [ciudad]", "[sector o ensanche], [ciudad]"], ["con barrio y ciudad", "con sector y ciudad"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
  diccionarios: DICCIONARIOS_RD, effi: "republica-dominicana",
};

export function RepublicaDominicana() {
  return <PaginaPais c={CONFIG} />;
}
