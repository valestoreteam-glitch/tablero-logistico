"use client";

import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DATOS_NI, leerDireccionNI, responderNI } from "@/lib/nicaragua";

const CONFIG: ConfigPais = {
  id: "nicaragua", nombre: "Nicaragua", plataforma: "Drop", moneda: "córdobas (C$)",
  costos: [
    ["Flete", "US$4,50, hasta 5 kg"],
    ["Devolución", "cobra el mismo flete de US$4,50. Promedio para calcular: 30 %"],
    ["Recaudo", "4 %, más 1 % de la plataforma"],
    ["Retiro en cripto", "3,39 % (3 % más el 13 % de esa comisión)"],
    ["Retiro por transferencia", "entre US$15 y US$25, según el banco"],
    ["Días de pago", "2 a 3 veces por semana; máximo 48 horas después de la entrega"],
  ],
  transportadoras: DATOS_NI.transportadoras, datos: DATOS_NI, leer: leerDireccionNI, responder: responderNI,
  lugar: ["municipio", "destinos"], division: "departamento",
  ejemploDireccion: "Barrio San Judas, del parque 3 cuadras al norte, casa 12, Managua",
  ejemploNovedad: "Boxful: no se ubica la dirección del cliente",
  sector: { re: /\b(barrio|bo|reparto|residencial|colonia|col|comarca|sector|urbanizacion|villa|anexo|bloque)\b/, txt: "el barrio, colonia o comarca" },
  numeroTxt: "un punto fijo con las cuadras",
  sinTxt: "La base solo trae 74 destinos. Si el suyo no aparece, no monte la guía sin confirmarlo antes con Boxful.",
  palabras: [["barrio [barrio], [ciudad]", "[barrio, colonia o comarca], [municipio]"], ["con barrio y ciudad", "con barrio, colonia o comarca y municipio"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
};

export function Nicaragua() {
  return <PaginaPais c={CONFIG} />;
}
