// Costa Rica: cantones, distritos y tiempo promedio por transportadora, y lectura de la dirección del cliente.
import datos from "@/data/costa-rica.json";
import { cargar, crearLectura, deUnLado } from "@/lib/cobertura-lugares";

export const DATOS_CR = cargar(datos);

export const leerDireccionCR = crearLectura(DATOS_CR, {
  pais: "Costa Rica", division: "provincia", telefono: /(?:\+?\s*506[\s-]*)?\b\d{4}[\s-]?\d{4}\b/g,
  repetidos: true,
  divisiones: [["sj", "San José"]],
});

const TIEMPOS = "Tiempos promedio por cantón al 20 de noviembre de 2026, de la creación a la entrega.";
export const EFFI_CR = deUnLado(DATOS_CR, ["Moovin", "Red Logistic"], { nota: `${TIEMPOS} Red Logistic trae el tiempo y los días de visita por distrito de la matriz de Effi (noviembre de 2025).`, listaTxt: "Distritos" });
export const DROP_CR = deUnLado(DATOS_CR, ["Moovin", "WYN (Wyn Mail America)"], { nota: TIEMPOS, listaTxt: "Distritos" });
