// Ecuador con Effi: cobertura de Laarcourier, Servientrega y Gintracom, y lectura de la dirección del cliente.
import datos from "@/data/ecuador.json";
import { cargar, ciudadAlFinal, crearLectura, crearRespuesta, type DatosCob } from "@/lib/cobertura-lugares";

// El archivo trae una cuarta columna de Dropi, que va en su propio lado (lib/ecuador-dropi.ts).
const todo = cargar(datos);
export const DATOS_EC: DatosCob = { ...todo, transportadoras: todo.transportadoras.slice(0, 3).map((t) => t.replace(" (Effi)", "")), lugares: todo.lugares.map((l) => ({ ...l, filas: l.filas.slice(0, 3) })) };

export const leerDireccionEC = ciudadAlFinal(DATOS_EC, crearLectura(DATOS_EC, {
  pais: "Ecuador", division: "provincia", telefono: /(?:\+?\s*593[\s-]*)?\b0?9\d{8}\b/g,
  divisiones: [["santo domingo de los colorados", "Santo Domingo de los Tsáchilas"], ["tsachilas", "Santo Domingo de los Tsáchilas"], ["sto domingo", "Santo Domingo de los Tsáchilas"]],
}));

export const responderEC = crearRespuesta(DATOS_EC, {
  nota: "Matriz de Effi de agosto de 2026 (Gintracom, enero de 2025), con tiempos aproximados.",
});
