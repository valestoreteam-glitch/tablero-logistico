// Ecuador por Dropi, visto por un dropshipper. Fuente: carpeta pública de transportadoras de Dropi Ecuador y su tabla de retiros, leídas el 30 de diciembre de 2026.
import datos from "@/data/ecuador-dropi.json";
import { cargar, ciudadAlFinal, crearLectura, crearRespuesta } from "@/lib/cobertura-lugares";

export const DATOS_EC_DROPI = cargar(datos);
export const TR_EC_DROPI = DATOS_EC_DROPI.transportadoras;

export const leerDireccionECDropi = ciudadAlFinal(DATOS_EC_DROPI, crearLectura(DATOS_EC_DROPI, {
  pais: "Ecuador", division: "provincia", telefono: /(?:\+?\s*593[\s-]*)?\b0?9\d{8}\b/g,
  divisiones: [["santo domingo de los colorados", "Santo Domingo de los Tsáchilas"], ["tsachilas", "Santo Domingo de los Tsáchilas"], ["sto domingo", "Santo Domingo de los Tsáchilas"]],
}));
export const responderECDropi = crearRespuesta(DATOS_EC_DROPI, {
  nota: "Cobertura, días de visita y sectores peligrosos de Dropi Ecuador. Semáforo de entregas de noviembre de 2026.",
  fijas: { Gintracom: "No tiene retiro en oficina", Veloces: "No tiene retiro en oficina" },
});

/** Semáforo por ciudad y transportadora: 1 rojo, 2 amarillo, 3 verde, otro sin dato; null si no llega. */
export type CiudadSem = { nombre: string; prov: string; sem: (number | null)[] };
export const SEMAFORO_EC_DROPI: CiudadSem[] = (datos.lugares as unknown as [string, string, string[], unknown[][], unknown, number[]][]).map(([nombre, prov, , filas, , sem]) => ({ nombre, prov, sem: sem.map((x, i) => (filas[i].length ? x : null)) }));

export const COSTOS_EC_DROPI: [string, string][] = [
  ["Flete", "lo muestra el cotizador de Dropi al crear la orden, según la ciudad, el peso y la transportadora"],
  ["Devolución", "Dropi indica que ninguna de las 5 transportadoras cobra el regreso ni genera otra guía con cobro"],
  ["Sobrepeso", "Laarcourier, Servientrega y Urbano vuelven a facturar si pasa de 2 kg. Gintracom (hasta 5 kg) y Veloces (hasta 2 kg) no"],
];
export const RETIROS_EC_DROPI: [string, string][] = [
  ["Banco Pichincha", "sin costo"],
  ["Otros bancos de Ecuador", "US$0,60 por retiro"],
  ["USDT", "US$5 + 3,50 %"],
  ["Dropi Pay (Colombia)", "4,5 % + 0,4 % por retiro"],
  ["Transferencia internacional", "US$57 + 5 %"],
  ["Tarifa plana", "8,40 %"],
];
export const NOTA_RETIROS_EC_DROPI = "Tabla de Dropi Ecuador del 30 de diciembre de 2026. También nombra cuenta colombiana, PayPal, Payoneer, Global66 y Coloca, pero no dice a cuál le aplica cada una de las dos últimas tarifas: confírmelo en Dropi antes de retirar por ahí.";

export const CONDICIONES_EC_DROPI: Record<string, string[]> = {
  Laarcourier: ["Recaudo máximo por guía: US$400", "Hasta 2 kg; si pasa, vuelve a facturar", "3 intentos de entrega", "Retiro en oficina: 5 días", "No indemniza robo con violencia"],
  Servientrega: ["Recaudo máximo por guía: US$500", "Hasta 2 kg; si pasa, vuelve a facturar", "2 intentos de entrega", "Retiro en oficina: 7 días (el diccionario de novedades dice 5)", "No indemniza robo con violencia"],
  Gintracom: ["Recaudo máximo por guía: US$500", "Hasta 5 kg y 45 × 30 cm", "3 intentos de entrega", "Sin retiro en oficina", "El cliente puede abrir el paquete", "Cancela la guía si no se despacha en 7 días", "No indemniza robo con violencia"],
  Veloces: ["Solo Quito, Guayaquil, Durán, Samborondón y La Aurora (Daule), con sus sectores", "Recaudo máximo por guía: US$250", "Hasta 2 kg y 30 × 30 cm", "3 intentos de entrega", "Sin retiro en oficina", "No indemniza daños ni robo con violencia"],
  Urbano: ["Recaudo máximo por guía: US$500", "Hasta 2 kg; si pasa, vuelve a facturar", "2 intentos de entrega", "Retiro en oficina: 7 días, o 4 si ya hubo un intento", "No indemniza robo con violencia"],
};
export const IGUAL_EC_DROPI = ["El cliente paga en efectivo y con el valor exacto: no hay tarjeta ni transferencia.", "La dirección se puede cambiar dentro de la misma ciudad, no a otra.", "Si el paquete ya está en la oficina, no vuelve a salir a reparto."];

export const PROHIBIDOS_EC_DROPI: [string, string][] = [
  ["Laarcourier", "dinero, cheques, joyas, títulos al portador, estupefacientes, sustancias peligrosas, combustibles, objetos de vidrio, armas y explosivos."],
  ["Servientrega", "materiales peligrosos o inflamables, gases, líquidos corrosivos, pinturas fuera de su empaque original, alimentos, animales vivos, muestras de laboratorio, dinero, joyas y metales preciosos, y productos que necesiten frío o calor."],
  ["Urbano", "dinero, documentos al portador, loterías, tarjetas de celular, joyas, obras de arte, armas, líquidos y cristales."],
  ["Gintracom", "estupefacientes, materiales peligrosos (explosivos, inflamables, radiactivos), dinero en efectivo y lo prohibido en el país."],
];

export type Guia = { titulo: string; resumen: string; pasos: string[]; ojo: string[]; enlaces: [string, string][] };
const drive = (id: string) => `https://drive.google.com/file/d/${id}/view`;
export const GUIAS_EC_DROPI: Guia[] = [
  {
    titulo: "Crear una orden a mano", resumen: "Cuando la venta llega por WhatsApp y no por la página.",
    pasos: ["Entrar a Productos, buscar el producto y tocar Enviar a cliente.", "Llenar los datos del cliente y la dirección completa.", "Escoger con recaudo o sin recaudo.", "Comparar las transportadoras en el cotizador y escoger una.", "Revisar el resumen y crear la orden."],
    ojo: ["Costa: manzana, lote o villa, barrio y referencia.", "Sierra: calle principal y secundaria, número, barrio y referencia.", "Oriente: parroquia o comuna, y referencia."],
    enlaces: [["Video", drive("1YEA0JOOE3ffD0qxvk4A3wJdb9F9YBuz-")]],
  },
  {
    titulo: "CAS: escribirle a la transportadora", resumen: "El canal de Dropi para un pedido con un problema puntual.",
    pasos: ["En Mis Pedidos, buscar el pedido y tocar el ícono de CAS.", "Escoger Transportadora y el motivo.", "Orden sin movimiento: solo si lleva más de 24 horas quieta.", "Corrección de estado: con foto de la guía física y del producto entregado.", "Informar novedad: solo si la guía pasó por Novedad.", "Seguir la respuesta en la Bandeja del CAS."],
    ojo: ["El CAS no soluciona novedades: esas se responden en el panel de Novedades.", "Se puede reabrir en las siguientes 24 horas."],
    enlaces: [["Manual", drive("1V2RreUEa5rvWd1HGkFKRruejI17179oc")], ["Video", drive("16R8ALv4nv2bYi_wmdpl0GrSWdhtj6nJK")]],
  },
  {
    titulo: "Garantía: el cliente recibió algo malo", resumen: "Para orden incompleta, mal funcionamiento, producto roto u orden diferente.",
    pasos: ["En Mis Pedidos, buscar el pedido y tocar el ícono de garantía.", "Escoger producto, cantidad y un teléfono de contacto.", "Escoger el tipo de garantía y el tipo de devolución.", "Explicar qué pasó y subir las pruebas: fotos o video.", "Seguir la respuesta en Mis Garantías."],
    ojo: ["Sin pruebas claras la garantía se demora."],
    enlaces: [["Video", drive("1L3UrhVw6L2Wts7g_snVtyhol3l5hAGmv")]],
  },
  {
    titulo: "Anular una guía que ya se generó", resumen: "Solo la puede pedir la tienda, y antes de que la recoja la transportadora.",
    pasos: ["Pedirle al proveedor que retenga el pedido y esperar que lo confirme.", "Pedir la anulación a Dropi por el botón flotante."],
    ojo: ["Hay máximo 48 horas; después se despacha.", "Si sale de las bodegas de Dropi en Quito o Guayaquil: lunes a viernes de 8:00 a 11:00 a. m. Los sábados no.", "Si la guía anulada se entrega a la transportadora, la cobran."],
    enlaces: [],
  },
];

export const RECLAMOS_EC_DROPI = {
  resumen: "Se abren por el botón flotante de Dropi. Siempre piden factura o nota de venta autorizada por el SRI, con fecha igual o anterior a la guía. Gintracom reconoce el costo del producto; las demás, el total de la orden.",
  casos: [
    ["Se perdió o se dañó en el reparto", "5 días hábiles para reclamar; con Urbano, 24 horas. Servientrega y Gintracom reconocen máximo el 80 %."],
    ["Lo robaron", "5 días hábiles; con Urbano, 24 horas. El robo no se indemniza, pero analizan el caso."],
    ["El cliente lo recibió dañado", "24 horas desde Entregado, con el video de cuando se preparó el pedido y el número de guía visible."],
    ["Mala gestión o retrasos", "3 días desde la devolución, con factura. No aplica si fue fuerza mayor."],
  ] as [string, string][],
  ojo: ["Servientrega paga en unos 90 días.", "No pagan si venía mal empacado, si era un contenido prohibido o si se reclamó tarde."],
  enlace: ["Documento de Dropi", drive("1FIrfXwu0_01pFEkdBuambuO018iee20t")] as [string, string],
};
export const ENLACES_EC_DROPI: [string, string][] = [["Novedades viales", drive("1Z3gkJ2s0sJzb7pDcn0hPhEocZD-_Y4er")], ["Cobertura de Dropi", drive("1oGGnQCQjcJKNflhFpz_3v0FDsICBxCnh")]];
