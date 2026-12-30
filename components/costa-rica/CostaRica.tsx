"use client";

import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DICCIONARIOS_CR } from "@/lib/diccionarios-effi";
import { DATOS_CR, leerDireccionCR, responderCR } from "@/lib/costa-rica";

const CONFIG: ConfigPais = {
  id: "costa-rica", nombre: "Costa Rica", plataforma: "Effi y Drop", moneda: "colones (₡)",
  transportadoras: DATOS_CR.transportadoras, datos: DATOS_CR, leer: leerDireccionCR, responder: responderCR,
  lugar: ["cantón", "cantones"], division: "provincia",
  ejemploDireccion: "200 m norte de la iglesia, San Rafael, Escazú, San José",
  ejemploNovedad: "Moovin: cliente no contesta",
  sector: { re: /\b(distrito|barrio|urbanizacion|residencial|condominio|sector|calle|avenida|iglesia|escuela|parque|metros|m|mts|km)\b/, txt: "una seña con la distancia en metros" },
  numeroTxt: "el número de casa o la distancia en metros",
  palabras: [["barrio [barrio], [ciudad]", "[distrito y barrio], [cantón]"], ["con barrio y ciudad", "con distrito y barrio y cantón"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
  diccionarios: DICCIONARIOS_CR, effi: "costa-rica",
};

export function CostaRica() {
  return <PaginaPais c={CONFIG} />;
}
