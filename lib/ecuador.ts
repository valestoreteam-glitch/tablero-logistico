// Ecuador: ciudades y trayecto de Dropi, y lectura de la dirección del cliente.
import datos from "@/data/ecuador.json";
import { cargar, crearLectura, crearRespuesta } from "@/lib/cobertura-lugares";

export const DATOS_EC = cargar(datos);

export const leerDireccionEC = crearLectura(DATOS_EC, {
  pais: "Ecuador", division: "provincia", telefono: /(?:\+?\s*593[\s-]*)?\b0?9\d{8}\b/g,
  divisiones: [["santo domingo de los colorados", "Santo Domingo de los Tsáchilas"], ["tsachilas", "Santo Domingo de los Tsáchilas"], ["sto domingo", "Santo Domingo de los Tsáchilas"]],
});

export const responderEC = crearRespuesta(DATOS_EC, { nota: "Ciudades de Dropi, con y sin contra entrega. La base no dice qué transportadora llega a cada ciudad (Laarcourier, Servientrega, Veloces, Gintracom, Urbano o Rocket): eso y el tiempo los da el cotizador de Dropi." });
