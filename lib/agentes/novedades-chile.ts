// Diccionarios de Chile: "Novedades y estados" de Blue Express, Starken, Veloces y Wiilog (carpeta pública de Dropi Chile).
import type { Diccionario, Novedad } from "@/lib/agentes/novedades";

const D = (id: string) => `https://drive.google.com/file/d/${id}/view`;
const SIN_CONTACTO = "Responder sin contactar al cliente ni mandar solo coordenadas o un enlace de mapa.";
const PLAZO = "Responder en máximo 72 horas hábiles en Dropi; si no, la guía se devuelve al remitente.";
const GESTION = "Después de una solución efectiva, la transportadora tiene 72 horas para el nuevo intento. No agenda día ni hora fija.";

const ESTADOS_DROPI: [string, string][] = [
  ["Pendiente confirmación", "Orden creada en Dropi; falta confirmar con el cliente."],
  ["Pendiente", "Confirmada; el proveedor todavía no genera la guía."],
  ["Guía generada", "El proveedor imprimió la etiqueta y embaló."],
  ["Preparado para la transportadora", "Embalado y rotulado, listo para el retiro."],
  ["Guía anulada / rechazado", "No se debe entregar a la transportadora."],
];

// Veloces y Wiilog usan exactamente el mismo diccionario en los archivos de Dropi.
const NOVEDADES_RM: Novedad[] = [
  { nombre: "No hay quien reciba", significa: "Nadie en el domicilio.", quien: "tienda", como: "Coordinar cuándo estará; puede dejar el dinero en conserjería, con un familiar o un vecino.", noHacer: SIN_CONTACTO },
  { nombre: "El cliente se niega a recibir", significa: "No quiere el producto.", quien: "tienda", como: "Entender el motivo; reagendar, explicar el producto o pedir la devolución.", noHacer: SIN_CONTACTO },
  { nombre: "Dirección incorrecta", significa: "La dirección de la guía no es la del cliente.", quien: "tienda", como: "Verificar calle, número, block, departamento, torre y referencias, y corregir.", noHacer: "Reenviar sin corregir la dirección." },
  { nombre: "Faltan datos para la entrega", significa: "Falta numeración, departamento, nombre o teléfono.", quien: "tienda", como: "Validar la dirección con el cliente y en el mapa, y agregar el dato faltante.", noHacer: "Pedir otro intento sin agregar el dato." },
  { nombre: "Zona de alto riesgo", significa: "Zona peligrosa para entregar.", quien: "tienda", como: "Proponer conserjería, trabajo, casa de un familiar u otro horario." },
  { nombre: "Devolución por pedido incompleto", significa: "El cliente dice que no venía completo.", quien: "tienda", como: "Validar con el cliente y con el proveedor (error de embalaje o entrega parcial)." },
  { nombre: "No tiene el dinero", significa: "No puede pagar.", quien: "tienda", como: "Confirmar si aún lo quiere y acordar un nuevo intento con el dinero listo; si no, devolver.", noHacer: "Reintentar sin confirmar que puede pagar." },
  { nombre: "No conocen al destinatario", significa: "En la dirección no lo conocen.", quien: "tienda", como: "Validar la dirección y quién está autorizado para recibir." },
  { nombre: "Destinatario se trasladó", significa: "Ya no vive ahí.", quien: "tienda", como: "Pedir la dirección nueva completa y confirmar que lo quiere." },
  { nombre: "Reprogramar entrega / cita previa", significa: "El cliente pide otra fecha o que lo llamen antes.", quien: "tienda", como: "Confirmar por llamada o WhatsApp cuándo puede recibir, dentro del plazo." },
  { nombre: "Pedido cancelado", significa: "Se avisó que no debe entregarse.", quien: "tienda", como: "Confirmar la cancelación; ofrecer reagendar o pedir la devolución." },
  { nombre: "Pedido repetido", significa: "Le llegó de nuevo el mismo pedido.", quien: "tienda", como: "Pedir foto de la etiqueta del anterior y coordinar la devolución de uno." },
  { nombre: "No contesta cliente", significa: "No logran contacto.", quien: "tienda", como: "Insistir por llamada, WhatsApp y correo; si no responde en el plazo, pedir la devolución." },
  { nombre: "Desconfianza del pedido", significa: "No recibe por desconfiar.", quien: "tienda", como: "Explicar el origen y el contenido, con foto si hace falta." },
  { nombre: "Publicidad engañosa / producto diferente", significa: "Dice que no es lo que compró.", quien: "tienda", como: "Pedir foto, aclarar si fue error del proveedor y ofrecer cambio o devolución." },
  { nombre: "Mercancía no solicitada", significa: "Dice que no pidió nada.", quien: "tienda", como: "Verificar si pidió otra persona a su nombre; si fue error, devolver." },
  { nombre: "Fuera de cobertura", significa: "La dirección está fuera del radio.", quien: "tienda", como: "Acordar otro punto de entrega dentro de la cobertura." },
  { nombre: "Difícil acceso", significa: "Calle cerrada, angosta, en mal estado o con feria.", quien: "tienda", como: "Dar referencias precisas o acordar un punto cercano." },
  { nombre: "Orden público o clima", significa: "Marchas, disturbios, lluvia, derrumbes.", quien: "tienda", como: "Avisar al cliente y reprogramar cuando se normalice." },
  { nombre: "Déficit de capacidad", significa: "El producto no salió a ruta por tamaño o peso.", quien: "tienda", como: "Avisar al cliente; revisar peso y medidas antes de despachar." },
  { nombre: "Siniestro", significa: "Robo o pérdida en la transportadora.", quien: "plataforma", como: "Informar al cliente, ofrecer reposición o reembolso y reclamar la indemnización dentro del plazo." },
];

const ESTADOS_RM: [string, string][] = [
  ["Recogido por transportadora", "Retirado en la bodega del proveedor."],
  ["Bodega origen", "En la bodega de la transportadora."],
  ["En tránsito", "Viaja del origen al destino."],
  ["Asignado / en ruta / en camino", "Asignado a un conductor y saliendo al domicilio."],
  ["Entregado", "Entregado al destinatario."],
  ["Novedad en bodega", "Volvió a bodega con novedad."],
  ["Bodega destino", "Regresó a bodega después de salir a ruta."],
  ["En proceso / en tránsito de devolución", "Se prepara o viaja de regreso."],
  ["Devolución en bodega / al proveedor", "En la bodega de la transportadora o ya con el proveedor."],
  ["Incautado / siniestrado", "Retenido por la autoridad, o hurtado."],
  ...ESTADOS_DROPI,
];

export const DICCIONARIOS_CL: Diccionario[] = [
  {
    id: "bluexpress", transportadora: "Blue Express", pais: "Chile", fuente: "Dropi Chile: Novedades y estados Blue-Express", drive: D("1iDyByabNpsx11N6QA1KGXEzsESFps6wL"),
    plazos: [PLAZO, GESTION, "Máximo 2 intentos de entrega.", "Punto Blue Express: 7 días para retirar, solo guías SIN recaudo.", "Indemnización: 48 horas desde la recepción."],
    estados: [
      ["Retirado / admitida en sucursal", "Recogido al proveedor o recibido en un punto."],
      ["En tránsito / arribado", "En viaje, o ya en la comuna o región de destino."],
      ["Ingreso camión / en reparto", "En el vehículo, último tramo al domicilio."],
      ["En espera en bodega de devolución", "En bodega para despacho, redirección o devolución: no siempre es una devolución."],
      ["En espera en oficina / manifestado desde agencia", "En sucursal sin salir todavía a despacho."],
      ["Movimiento detalle de ruteo / pick up hub", "Movimiento interno en la base."],
      ["Disponible en sucursal", "El cliente lo retira. Solo guías SIN recaudo."],
      ["Novedad solucionada / solución incorrecta", "Recibieron la respuesta, o la respuesta no permite gestionar."],
      ["Entregado", "Entregado al cliente."],
      ["Devolución a remitente / devolución entregada", "Va de regreso, o ya llegó al proveedor."],
      ...ESTADOS_DROPI,
    ],
    novedades: [
      { nombre: "Cambio de domicilio", significa: "El cliente ya no vive ahí.", quien: "tienda", como: "Pedir la dirección nueva completa; la misma calle puede existir en varias comunas.", noHacer: "Pedir otro intento sin la dirección nueva." },
      { nombre: "Faltan datos para la entrega", significa: "Falta información o referencias.", quien: "tienda", como: "Calle, número, departamento, torre, comuna y región; teléfono de 8 dígitos después de +56 9.", noHacer: SIN_CONTACTO },
      { nombre: "Dirección inubicable o incorrecta", significa: "No es válida, está incompleta o no existe. No habrá foto: no hubo intento.", quien: "tienda", como: "Corregirla con el cliente; en zona rural, calles cercanas o kilómetro.", noHacer: SIN_CONTACTO },
      { nombre: "Comuna errada", significa: "La comuna no corresponde a la región.", quien: "tienda", como: "Validar comuna y región con el cliente y en el mapa.", noHacer: "Pedir otro intento sin corregir la comuna." },
      { nombre: "Carga dañada", significa: "Daño parcial o total del producto o el embalaje.", quien: "tienda", como: "Pedir la devolución; el proveedor reclama al recibirlo.", noHacer: "Pedir otro intento: el cliente recibiría un producto dañado." },
      { nombre: "Nadie en casa", significa: "No había nadie.", quien: "transportadora", como: "Segundo intento automático en máximo 72 horas hábiles. Avisar al cliente." },
      { nombre: "Sin acceso", significa: "Feria, bloqueo o restricción de entrada.", quien: "transportadora", como: "Segundo intento automático. Leer el comentario del transportista." },
      { nombre: "Oficina o local cerrado", significa: "Dirección comercial cerrada.", quien: "transportadora", como: "Segundo intento automático. Validar el horario; soporte puede cambiar la dirección." },
      { nombre: "Mal ruteo courier", significa: "Lo mandaron a otra comuna por error.", quien: "transportadora", como: "Redirigen en máximo 72 horas hábiles. Avisar a soporte." },
      { nombre: "Problema de cobro", significa: "El cliente no tenía el dinero.", quien: "transportadora", como: "Segundo intento automático. Avisar para que tenga el efectivo o lo deje en conserjería." },
      { nombre: "Rehúsa producto", significa: "Quería abrir el paquete antes de pagar.", quien: "transportadora", como: "Devolución automática, un solo intento. Avisar desde la venta que no se abre antes de pagar." },
      { nombre: "Producto no corresponde", significa: "Pagó y lo devolvió en el mismo momento.", quien: "transportadora", como: "Devolución automática. En Dropi sale entregado y después “no corresponde”." },
      { nombre: "Destinatario rechaza entrega", significa: "No recibe el pedido.", quien: "transportadora", como: "Devolución automática con evidencia, un solo intento. Prevenir confirmando antes del despacho." },
    ],
  },
  {
    id: "starken", transportadora: "Starken", pais: "Chile", fuente: "Dropi Chile: Novedades y estados Starken", drive: D("1M4yvF7_u5Q5dBRdfNtw9_p2HN73B5qog"),
    plazos: [PLAZO, GESTION, "Máximo 3 intentos de entrega.", "Entrega futura: hasta 7 días calendario desde la novedad.", "Sucursal: 5 días para retirar, solo guías SIN recaudo.", "Indemnización: 12 horas desde la recepción."],
    estados: [
      ["En origen", "Retirado en la bodega del proveedor."],
      ["En proceso de recepción", "En una sucursal o centro de la transportadora."],
      ["En tránsito / en destino", "En viaje, o ya en la comuna o región del cliente."],
      ["En reparto a domicilio", "Camino al domicilio."],
      ["Entregado", "Entregado al cliente."],
      ["Devolución", "De regreso al remitente. Starken genera una guía nueva para devolver."],
      ["Novedad solucionada", "Recibieron la respuesta a la novedad."],
      ["Cerrado con problema", "Hubo una incidencia: contactar a Dropi."],
      ["Carga decomisada", "Por embalaje, zona franca o falta de documentos tributarios."],
      ...ESTADOS_DROPI,
    ],
    novedades: [
      { nombre: "No se ubica destinatario", significa: "Llegaron y el cliente no estaba.", quien: "tienda", como: "Confirmar si vive ahí y quién puede recibir y pagar. Si ya no vive ahí, se devuelve.", noHacer: SIN_CONTACTO },
      { nombre: "Entrega futura", significa: "El cliente pidió otro día.", quien: "tienda", como: "Confirmar una fecha dentro de 7 días calendario; si no puede, que reciba un familiar o devolver." },
      { nombre: "Sin dinero", significa: "No tenía con qué pagar.", quien: "tienda", como: "Confirmar si lo quiere y pedir nuevo intento. Paga con efectivo o tarjeta." },
      { nombre: "Rechazado por cliente", significa: "Decidió no recibir.", quien: "tienda", como: "Ver la evidencia y confirmar; si es definitivo, devolver cuanto antes." },
      { nombre: "Rechazado por daños", significa: "Llegó con daños visibles.", quien: "tienda", como: "Pedir fotos y tramitar la devolución.", noHacer: "Pedir otro intento de entrega." },
      { nombre: "Dirección incorrecta", significa: "Dirección o comuna con errores.", quien: "tienda", como: "Corregir con el cliente. Solo en la Región Metropolitana se puede cambiar la comuna; en regiones se devuelve.", noHacer: SIN_CONTACTO },
      { nombre: "Sin moradores", significa: "No había nadie.", quien: "transportadora", como: "Nuevo intento automático al siguiente día hábil. Avisar al cliente." },
      { nombre: "Móvil no entrega", significa: "El vehículo tuvo un problema.", quien: "transportadora", como: "Nuevo intento automático al siguiente día hábil." },
      { nombre: "COD sin dinero", significa: "No tenía el dinero en ese momento.", quien: "transportadora", como: "Nuevo intento automático al siguiente día hábil. Avisar para que lo tenga listo." },
    ],
  },
  ...([["veloces", "Veloces", "1xg9-Qm2Br0qf3NcbdoIv5ijiCC7jjVou"], ["wiilog", "Wiilog", "1gnDLG-PexWTXlPrHeFt5VYc5-v6ZRct3"]] as const).map(([id, t, drive]): Diccionario => ({
    id, transportadora: t, pais: "Chile", fuente: `Dropi Chile: Novedades y estados ${t}`, drive: D(drive),
    plazos: [PLAZO, GESTION, "Máximo 3 intentos de entrega.", "Sin sucursales: no hay retiro por el cliente.", "Indemnización: 3 días hábiles desde la recepción."],
    estados: ESTADOS_RM, novedades: NOVEDADES_RM,
  })),
];
