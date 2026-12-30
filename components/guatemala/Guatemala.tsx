"use client";

import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DICCIONARIOS_GT } from "@/lib/diccionarios-effi";
import { DATOS_GT, leerDireccionGT, responderGT } from "@/lib/guatemala";

const CONFIG: ConfigPais = {
  id: "guatemala", nombre: "Guatemala", plataforma: "Effi, Dropi y Drop", moneda: "quetzales (Q)",
  costosCon: "Drop",
  costos: [
    ["Flete", "Q35 fijo a cualquier lugar del país"],
    ["Devolución", "Q35, después de 2 intentos de entrega. Promedio para calcular: 30 %"],
    ["Recaudo", "4 %"],
    ["Retiro en cripto", "3,39 % (3 % más el 13 % de esa comisión)"],
    ["Días de pago", "igual que Honduras. Cripto: miércoles y viernes (antes del mediodía, el mismo día; después, en 24 horas). Transferencia: lunes a viernes, en 2 a 3 días hábiles"],
    ["Con Dropi es aparte", "falta su tarifa"],
  ],
  otrosCostos: { con: "Effi", costos: [
    ["Flete con Cargo Expreso, de 1 a 22 kg", "Q29,50 dentro de la capital y Q35,50 fuera, hasta 599 guías al mes"],
    ["Con más guías al mes", "desde 600: Q28 y Q33,50. Desde 1.800: Q26 y Q31,50. Desde 4.200: Q24,50 y Q29,50"],
    ["Recaudo", "4 %, solo en efectivo"],
    ["Seguro", "gratis hasta Q700 de valor declarado; por encima, 2 % sobre todo el valor"],
    ["Devolución", "paga el flete de ida y el seguro, si aplica, después de 3 intentos. No paga recaudo ni regreso"],
    ["Retiro del dinero", "Q8 a un banco de un país donde opera Effi, como Colombia; Q280 a un país donde no opera. De lunes a sábado. También puede pagar por Payoneer y PayPal"],
    ["Por confirmar", "la propuesta no dice si el flete incluye IVA"],
    ["Fuente", "propuesta comercial de Effi del 18 de septiembre de 2026. El flete hasta 599 guías está calculado con su descuento del 10 %"],
  ] },
  transportadoras: DATOS_GT.transportadoras, datos: DATOS_GT, leer: leerDireccionGT, responder: responderGT,
  lugar: ["municipio", "municipios"], division: "departamento",
  ejemploDireccion: "4a calle 5-20, zona 1, Mixco, Guatemala",
  ejemploNovedad: "Forza: el cliente no contesta y no se ubica la dirección",
  sector: { re: /\b(zona|zna|zn|z ?\d+|aldea|colonia|col|barrio|canton|caserio|residencial(es)?|condominio|lotificacion|parcelamiento|finca|sector|comunidad|km|kilometro)\b/, txt: "la zona, colonia o aldea" },
  numeroTxt: "la calle con número o una referencia",
  palabras: [["barrio [barrio], [ciudad]", "[zona, colonia o aldea], [municipio]"], ["con barrio y ciudad", "con zona, colonia o aldea y municipio"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
  diccionarios: DICCIONARIOS_GT, effi: "guatemala",
};

export function Guatemala() {
  return <PaginaPais c={CONFIG} />;
}
