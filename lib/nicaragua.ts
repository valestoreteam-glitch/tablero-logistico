// Nicaragua: 74 destinos de Drop / Boxful, y lectura de la dirección del cliente.
import datos from "@/data/nicaragua.json";
import { cargar, crearLectura, crearRespuesta } from "@/lib/cobertura-lugares";

export const DATOS_NI = cargar(datos);

export const leerDireccionNI = crearLectura(DATOS_NI, {
  pais: "Nicaragua", division: "departamento", telefono: /(?:\+?\s*505[\s-]*)?\b\d{4}[\s-]?\d{4}\b/g,
  divisiones: [],
});

export const responderNI = crearRespuesta(DATOS_NI, { nota: "Los pedidos se montan en Drop. Contra entrega con el monto exacto en córdobas, sin redondear. No se envía dinero ni joyas." });
