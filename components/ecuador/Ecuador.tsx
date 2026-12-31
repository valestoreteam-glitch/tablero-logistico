"use client";

import { DropiEcuador } from "@/components/ecuador/DropiEcuador";
import { Lados, useLado } from "@/components/pais/lados";
import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DICCIONARIOS_EC } from "@/lib/diccionarios-effi";
import { DATOS_EC, leerDireccionEC, responderEC } from "@/lib/ecuador";

const CONFIG: ConfigPais = {
  id: "ecuador", nombre: "Ecuador", plataforma: "Effi y Dropi", moneda: "dólares",
  transportadoras: ["Laarcourier", "Servientrega", "Veloces", "Gintracom", "Urbano", "Rocket"], datos: DATOS_EC, leer: leerDireccionEC, responder: responderEC,
  lugar: ["ciudad", "ciudades"], division: "provincia",
  ejemploDireccion: "Urb. La Joya, etapa Zafiro, mz 5 villa 12, Daule, Guayas",
  ejemploNovedad: "Laarcourier: no hay quien reciba",
  sector: { re: /\b(barrio|urb|urbanizacion|ciudadela|cdla|sector|conjunto|cooperativa|coop|recinto|etapa|lotizacion|parroquia)\b/, txt: "la urbanización, ciudadela o sector" },
  numeroTxt: "la dirección con número, o la manzana y la villa",
  palabras: [["barrio [barrio], [ciudad]", "[urbanización, ciudadela o sector], [ciudad]"], ["con barrio y ciudad", "con urbanización, ciudadela o sector y ciudad"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
  diccionarios: DICCIONARIOS_EC, effi: "ecuador",
};

const LADOS = ["effi", "dropi"] as const;

/** Cada plataforma va completa en su lado, con sus propios costos y transportadoras. */
export function Ecuador({ inicial }: { inicial?: string }) {
  const [lado, elegir] = useLado(LADOS, inicial);
  const pestanas = <Lados lados={LADOS} lado={lado} elegir={elegir} />;
  if (lado === "dropi") return <DropiEcuador pestanas={pestanas} textos={CONFIG} />;
  return <PaginaPais c={{ ...CONFIG, plataforma: "Effi", con: "effi", transportadoras: DATOS_EC.transportadoras, pestanas }} />;
}
