"use client";

import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DICCIONARIOS_CR } from "@/lib/diccionarios-effi";
import { DATOS_CR, leerDireccionCR, responderCR } from "@/lib/costa-rica";

const CONFIG: ConfigPais = {
  id: "costa-rica", nombre: "Costa Rica", plataforma: "Effi y Drop", moneda: "colones (₡)",
  costosCon: "Effi",
  costos: [
    ["Flete con Moovin, hasta 5 kg", "₡2.630 en el Gran Área Metropolitana y ₡3.600 fuera"],
    ["Flete con Red Logistic, hasta 1 kg", "₡2.930 en el Gran Área Metropolitana, ₡3.420 fuera y ₡4.890 en zona especial. Cada kilo de más: ₡920, ₡1.090 y ₡1.220"],
    ["Recaudo", "4 %, hasta ₡300.000"],
    ["Manejo (seguro)", "Moovin, sin costo hasta ₡300.000. Red Logistic, 1,5 % del valor declarado, contado sobre ₡15.000 como mínimo"],
    ["Devolución", "paga el flete de ida y el manejo. No paga recaudo ni el regreso. Moovin hace 2 intentos y Red Logistic 3"],
    ["Alistamiento", "₡1.100 por envío, solo si sale de la bodega de Effi. Se cobra también si el pedido se devuelve"],
    ["Descuento por volumen al mes", "10 % desde 90 guías, 15 % desde 600, 20 % desde 1.800 y 25 % desde 3.000"],
    ["Retiro del dinero", "₡600 a un banco de un país donde opera Effi, como Colombia; ₡18.000 a un país donde no opera. De lunes a sábado. También puede pagar por Payoneer y PayPal"],
    ["Tiempos según Effi", "24 a 48 horas en el Gran Área Metropolitana. Fuera, 48 a 72 horas; zona especial de Red Logistic, 72 a 96"],
    ["Con Drop es aparte", "recaudo del 4 % y retiro en cripto del 3,39 %. Faltan el flete y el cobro por devuelto"],
    ["Fuente", "propuesta comercial de Effi del 13 de septiembre de 2026"],
  ],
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
