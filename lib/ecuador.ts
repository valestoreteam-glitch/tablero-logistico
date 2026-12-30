// Ecuador: cobertura por Effi (Laarcourier, Servientrega y Gintracom), trayecto de Dropi, y lectura de la dirección del cliente.
import datos from "@/data/ecuador.json";
import { cargar, crearLectura, crearRespuesta } from "@/lib/cobertura-lugares";

export const DATOS_EC = cargar(datos);

export const leerDireccionEC = crearLectura(DATOS_EC, {
  pais: "Ecuador", division: "provincia", telefono: /(?:\+?\s*593[\s-]*)?\b0?9\d{8}\b/g,
  divisiones: [["santo domingo de los colorados", "Santo Domingo de los Tsáchilas"], ["tsachilas", "Santo Domingo de los Tsáchilas"], ["sto domingo", "Santo Domingo de los Tsáchilas"]],
});

export const responderEC = crearRespuesta(DATOS_EC, {
  nota: "Laarcourier, Servientrega y Gintracom son por Effi: matriz de agosto de 2026 (Gintracom, enero de 2025), con tiempos aproximados. Dropi trae la lista de ciudades sin decir qué transportadora llega (Laarcourier, Servientrega, Veloces, Gintracom, Urbano o Rocket): eso lo da su cotizador.",
});
