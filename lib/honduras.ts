// Honduras: municipios, poblados y agencias por transportadora, y lectura de la dirección del cliente.
import datos from "@/data/honduras.json";
import { cargar, crearLectura, crearRespuesta } from "@/lib/cobertura-lugares";

export const DATOS_HN = cargar(datos);

export const leerDireccionHN = crearLectura(DATOS_HN, {
  pais: "Honduras", division: "departamento", telefono: /(?:\+?\s*504[\s-]*)?\b\d{4}[\s-]?\d{4}\b/g,
  divisiones: [["fco morazan", "Francisco Morazán"], ["fm", "Francisco Morazán"], ["morazan", "Francisco Morazán"], ["roatan islas de la bahia", "Islas de la Bahía"], ["islas de bahia", "Islas de la Bahía"]],
});

export const responderHN = crearRespuesta(DATOS_HN, { nota: "Primero las que entregan a domicilio. Los pedidos se montan en Drop. Forza guarda el paquete 5 días en agencia.", fijas: { Urbanbox: "Atiende por colonia: confirme la colonia exacta" } });
