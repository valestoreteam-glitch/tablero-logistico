"use client";

import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DICCIONARIOS_RD } from "@/lib/diccionarios-effi";
import { DATOS_RD, leerDireccionRD, responderRD, SECTOR_RD } from "@/lib/republica-dominicana";

const CONFIG: ConfigPais = {
  id: "republica-dominicana", nombre: "República Dominicana", plataforma: "Effi", moneda: "pesos dominicanos (RD$)",
  costos: [
    ["Flete provincial, de 1 a 5 kg", "RD$286; a destino especial, RD$329"],
    ["Flete nacional, de 1 a 5 kg", "RD$358; a destino especial, RD$400"],
    ["Manejo (seguro)", "1 % del valor declarado. Asegura hasta RD$60.000"],
    ["Recaudo", "3 %, mínimo RD$60, impuestos incluidos"],
    ["Devolución", "paga el flete de ida, el manejo y el alistamiento. No paga recaudo ni el viaje de regreso"],
    ["Alistamiento", "RD$66 más ITBIS del 18 % (RD$77,88), solo si sale de la bodega de Effi. Se cobra también si el pedido se devuelve"],
    ["Descuento por volumen al mes", "10 % desde 120 guías, 15 % desde 600, 20 % desde 1.200 y 25 % desde 1.800. Se pide a Effi al mes siguiente"],
    ["Retiro del dinero", "entre billeteras de Effi, sin costo. A un banco de un país donde opera Effi, como Colombia, RD$62 más 0,18 % del valor retirado; a un país donde no opera, RD$2.170 más 0,18 %. También puede pagar por Payoneer y PayPal"],
    ["Días de pago", "el saldo queda disponible al entregar la guía. Si pide el retiro antes de las 9 a. m. sale ese día; después, al día siguiente. De lunes a sábado"],
    ["Tamaño máximo", "5 kg, y 45 × 35 × 35 cm"],
  ],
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
