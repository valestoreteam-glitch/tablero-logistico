// Perú: distritos, ciudades de Swayp y Alidriver, y agencias de Shalom, y lectura de la dirección del cliente.
import datos from "@/data/peru.json";
import { cargar, crearLectura, crearRespuesta } from "@/lib/cobertura-lugares";

export const DATOS_PE = cargar(datos);

export const leerDireccionPE = crearLectura(DATOS_PE, {
  pais: "Perú", division: "departamento", telefono: /(?:\+?\s*51[\s-]*)?\b9\d{2}[\s-]?\d{3}[\s-]?\d{3}\b/g,
  divisiones: [["lima metropolitana", "Lima"], ["ancash", "Áncash"], ["la merced junin", "Junín"], ["cuzco", "Cusco"]],
});

export const responderPE = crearRespuesta(DATOS_PE, { nota: "Swayp y Alidriver entregan contra entrega. Shalom es solo para retirar en agencia: falta confirmar si recauda.", fijas: { Alidriver: "Tiempo: falta el dato", Shalom: "El cliente recoge en una agencia de la lista de abajo" } });
