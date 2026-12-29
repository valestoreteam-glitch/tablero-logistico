"use client";

import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DATOS_PE, leerDireccionPE, responderPE } from "@/lib/peru";

const CONFIG: ConfigPais = {
  id: "peru", nombre: "Perú", plataforma: "Mastershop", moneda: "soles (S/)",
  transportadoras: DATOS_PE.transportadoras, datos: DATOS_PE, leer: leerDireccionPE, responder: responderPE,
  lugar: ["distrito", "distritos"], division: "departamento",
  ejemploDireccion: "Av. Benavides 1851, urb. Aurora, Miraflores, Lima",
  ejemploNovedad: "Alidriver: cliente ausente, no contesta",
  numeroTxt: "la dirección con número",
  palabras: [["barrio [barrio], [ciudad]", "[urbanización o sector], [distrito]"], ["con barrio y ciudad", "con urbanización o sector y distrito"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
};

export function Peru() {
  return <PaginaPais c={CONFIG} />;
}
