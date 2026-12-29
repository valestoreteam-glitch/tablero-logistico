// Costa Rica: cantones, distritos y tiempo promedio por transportadora, y lectura de la dirección del cliente.
import datos from "@/data/costa-rica.json";
import { cargar, crearLectura, crearRespuesta } from "@/lib/cobertura-lugares";

export const DATOS_CR = cargar(datos);

export const leerDireccionCR = crearLectura(DATOS_CR, {
  pais: "Costa Rica", division: "provincia", telefono: /(?:\+?\s*506[\s-]*)?\b\d{4}[\s-]?\d{4}\b/g,
  repetidos: true,
  divisiones: [["sj", "San José"]],
});

export const responderCR = crearRespuesta(DATOS_CR, { nota: "Tiempos promedio por cantón al 20 de noviembre de 2026, de la creación a la entrega. Red Logistic trae el tiempo y los días de visita por distrito de la matriz de Effi (noviembre de 2025). En Effi salen Moovin y Red Logistic; en Drop, Moovin y WYN.", listaTxt: "Distritos" });
