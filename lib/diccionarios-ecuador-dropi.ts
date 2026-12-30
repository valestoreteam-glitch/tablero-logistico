// Novedades y estados de las 5 transportadoras de Dropi Ecuador, en palabras simples. Fuente: carpeta pública "Novedades y estados" de Dropi Ecuador.
// Los nombres son los que muestra Dropi, para que se reconozcan al pegarlos.
import type { Diccionario, Novedad } from "@/lib/novedad-tipos";

const SOLO_VOLVER = "Escribir solo “volver a ofrecer”: Dropi la toma como solución no efectiva y el pedido se devuelve.";
const SIN_HABLAR = "Responder sin haber hablado con el cliente, o escribir solo “volver a ofrecer”.";
const NO_RESPONDER = "Responder la novedad: no necesita respuesta.";
const RECIBE_24 = "Hablar con el cliente y escribir el número al que lo contactó, quién recibe y el día, máximo en 24 horas.";
const DIRECCION = "Pedirle al cliente la dirección completa desde cero: sector, calle principal y secundaria, número, referencia y dos teléfonos.";
const EFECTIVO = "Confirmar que ya tiene el valor exacto en efectivo y el día en que recibe, máximo en 24 horas.";
const PRIMEROS: [string, string][] = [
  ["Pendiente confirmación", "La orden llegó sola desde la página de ventas; falta aprobarla."],
  ["Pendiente", "La tienda aprobó o creó la orden; todavía no hay número de guía."],
  ["Cancelado", "La tienda canceló la orden antes de generar la guía."],
];
const RECHAZADA: [string, string] = ["Rechazada", "La orden ya tenía guía y se anuló. Se pide a Dropi, y el paquete no se puede entregar a la transportadora porque lo cobra."];
const NOV: [string, string][] = [["Novedad", "No se pudo entregar: la tienda tiene que gestionarla."], ["Novedad solucionada", "Ya se respondió; en los próximos días sale otra vez a entrega."]];
const FIN: [string, string][] = [["Devolución", "No se pudo entregar y va de regreso al remitente."], ["Entregada", "Entregada al cliente."]];
const fuente = "Diccionario de Dropi Ecuador";

const LAAR: Diccionario = {
  id: "laarcourier-ec-dropi", transportadora: "Laarcourier", pais: "Ecuador", fuente,
  plazos: ["3 intentos de entrega.", "La nueva fecha no puede pasar de 24 horas.", "En oficina lo guardan 5 días."],
  estados: [...PRIMEROS, ["Guía generada", "Ya hay guía y se ve en Dropi."], ["Por recolectar", "Espera a que la recojan en la bodega del proveedor."], RECHAZADA, ["En bodega", "Llegó al centro logístico de la transportadora."], ["En tránsito", "Viaja a otra ciudad."], ["Zona de entrega", "Sale a entrega."], ...NOV, ...FIN],
  novedades: [
    { nombre: "No contesta destinatario", significa: "No encuentran la ubicación, lo llamaron y no contestó.", quien: "tienda", como: `${RECIBE_24} Dar otro número si lo hay.`, noHacer: SIN_HABLAR },
    { nombre: "Destinatario no desea recibir", significa: "El cliente no aceptó el pedido.", quien: "tienda", como: `Dejar claro que sí va a recibir. ${RECIBE_24} Si no lo quiere, pedir la devolución.`, noHacer: SIN_HABLAR },
    { nombre: "No hay quién reciba", significa: "No había nadie o estaba cerrado.", quien: "tienda", como: `${RECIBE_24} Puede ser un familiar: poner nombre y teléfono.`, noHacer: SIN_HABLAR },
    { nombre: "Destinatario desconocido", significa: "En esa dirección no conocen al cliente.", quien: "tienda", como: `Revisar ciudad y dirección, y decir por quién preguntar. ${RECIBE_24}`, noHacer: SIN_HABLAR },
    { nombre: "Dirección incorrecta / insuficiente", significa: "La dirección no aparece o no existe en esa ciudad.", quien: "tienda", como: DIRECCION, noHacer: SOLO_VOLVER },
    { nombre: "Dirección no válida", significa: "La dirección no aparece o no existe en esa ciudad.", quien: "tienda", como: DIRECCION, noHacer: SOLO_VOLVER },
    { nombre: "Mal direccionado cliente", significa: "La dirección es de otra ciudad.", quien: "tienda", como: "Si es la misma ciudad, corregir la dirección. Si es otra, pedir la devolución y crear una guía nueva: no la mandan a otra ciudad.", noHacer: SOLO_VOLVER },
    { nombre: "Cambio de dirección", significa: "Hay que entregar en otra dirección.", quien: "tienda", como: "Dar la dirección nueva completa, de la misma ciudad. Si es otra ciudad, pedir la devolución.", noHacer: SOLO_VOLVER },
    { nombre: "Fuera de cobertura", significa: "No llegan a esa dirección.", quien: "tienda", como: "Avisar al cliente y acordar que lo retire en una oficina de Laarcourier en máximo 5 días, o dar otra dirección de la misma ciudad.", noHacer: "Escribir “volver a ofrecer”: ya avisaron que no llegan." },
    { nombre: "No dinero", significa: "No tenía el dinero o quería pagar por otro medio.", quien: "tienda", como: EFECTIVO, noHacer: SIN_HABLAR },
    { nombre: "Destino cerrado", significa: "En la primera visita no había nadie.", quien: "tienda", como: `${RECIBE_24} También puede recibir un vecino que pague.`, noHacer: SIN_HABLAR },
    { nombre: "Envío listo en oficina", significa: "El paquete espera al cliente en una oficina.", quien: "tienda", como: "Avisarle la oficina, el valor en efectivo y que tiene 5 días.", noHacer: SOLO_VOLVER },
    { nombre: "Cliente no retira de oficina", significa: "Está en la oficina y el cliente no ha ido.", quien: "tienda", como: "Hablar con el cliente y escribir en qué oficina y qué día lo retira.", noHacer: SOLO_VOLVER },
    { nombre: "Rechazo de pago", significa: "Dice que el valor no es el acordado.", quien: "tienda", como: "Aclarar el valor con el cliente y acordar la entrega en máximo 2 días. El pago es en efectivo.", noHacer: SOLO_VOLVER },
    { nombre: "Fallecido", significa: "Informan que el cliente falleció.", quien: "tienda", como: "Preguntar si un familiar lo recibe, en máximo 2 días; si no, pedir la devolución.", noHacer: SOLO_VOLVER },
    { nombre: "No permiten el ingreso", significa: "No dejaron entrar al repartidor.", quien: "tienda", como: "Acordar con el cliente cómo recibe y la fecha, máximo en 2 días.", noHacer: SOLO_VOLVER },
    { nombre: "Zona peligrosa", significa: "El repartidor no puede entrar al sector.", quien: "tienda", como: "Acordar un punto de encuentro o mandarlo a la oficina más cercana, máximo en 24 horas.", noHacer: SOLO_VOLVER },
  ],
};

const RETIRO_SE = "Avisar al cliente. Escribir en qué oficina y qué día lo retira. Desde que entra a la oficina no vuelve a salir a reparto. Si va otra persona, lleva copia de la cédula del titular.";
const SERVIENTREGA: Diccionario = {
  id: "servientrega-ec-dropi", transportadora: "Servientrega", pais: "Ecuador", fuente,
  plazos: ["2 intentos de entrega.", "La nueva fecha no puede pasar de 24 horas.", "Sin solución en 36 horas, pasa a devolución.", "En oficina, retírelo en 5 días: el diccionario dice 5 y la tabla de condiciones, 7."],
  estados: [
    ...PRIMEROS, ["Guía generada / Generado cliente corporativo", "Ya hay guía y se ve en Dropi."], ["Por recolectar", "Espera a que la recojan en la bodega del proveedor."], RECHAZADA,
    ["Ingresando de recolección", "La transportadora ya la recogió."], ["Traslado a centro logístico", "Va a la bodega de la transportadora."], ["Ingresando", "Está entrando a un centro logístico."],
    ["Ingreso a confirmación", "La están confirmando porque faltan datos del cliente."], ["En ruta", "Viaja a otra ciudad."], ["Para retiro en agencia Servientrega", "Ya está en la agencia para que el cliente la retire."],
    ["En distribución para entrega en agencia", "La van a dejar en una oficina para retiro."], ["En distribución a cliente", "Sale a entrega."], ["Distribución reprogramada con prioridad", "La entregan ese día o en la próxima visita."],
    ["Cliente solicita retirar en CS", "El cliente la retira en la oficina."], ["Por solicitud del remitente", "Sale otra vez a ruta o se devuelve, según lo que pidió la tienda."], ...NOV, ...FIN, ["Devolución al remitente", "Ya volvió al remitente."],
  ],
  novedades: [
    { nombre: "Titular se negó a recibir / no desea el producto", significa: "No aceptó el pedido. Solo se puede solucionar si fue porque no lo quería, no lo pidió, estaba fuera de la ciudad o no tenía cómo pagar; por otra causa se devuelve.", quien: "tienda", como: `Dejar claro que sí va a recibir. ${RECIBE_24}`, noHacer: "Responder sin hablar con el cliente, o escribir solo “volver a ofrecer” o “dirección correcta”." },
    { nombre: "No hay quién reciba", significa: "No había nadie o estaba cerrado.", quien: "tienda", como: `${RECIBE_24} Puede ser un familiar: poner nombre y teléfono.`, noHacer: SIN_HABLAR },
    { nombre: "No lo conocen", significa: "En esa dirección no conocen al cliente.", quien: "tienda", como: `Revisar ciudad y dirección, y decir por quién preguntar. ${RECIBE_24}`, noHacer: SIN_HABLAR },
    { nombre: "Dirección incorrecta", significa: "La dirección no aparece o no existe en esa ciudad.", quien: "tienda", como: `${DIRECCION} Hay 36 horas.`, noHacer: SOLO_VOLVER },
    { nombre: "Faltan datos en dirección", significa: "La dirección está incompleta.", quien: "tienda", como: `${DIRECCION} Hay 36 horas.`, noHacer: SOLO_VOLVER },
    { nombre: "Mal zonificado (es de otra ciudad)", significa: "La dirección es de otra ciudad.", quien: "transportadora", como: "Se devuelve de inmediato: no la mandan a otra ciudad. Cree una guía nueva con la ciudad correcta.", noHacer: SOLO_VOLVER },
    { nombre: "Destino fuera de cobertura", significa: "No llegan a esa dirección.", quien: "tienda", como: "Avisar al cliente y acordar que lo retire en una oficina en máximo 5 días, o dar otra dirección de la misma ciudad.", noHacer: "Escribir “volver a ofrecer”: ya avisaron que no llegan." },
    { nombre: "Cerrado", significa: "En la primera visita no había nadie.", quien: "tienda", como: `${RECIBE_24} También puede recibir un vecino que pague.`, noHacer: SIN_HABLAR },
    { nombre: "Se trasladó / cambio de dirección", significa: "Ya no vive ahí o hay que entregar en otra dirección.", quien: "tienda", como: "Dar la dirección nueva completa, de la misma ciudad, máximo en 24 horas. Si es otra ciudad, pedir la devolución.", noHacer: SOLO_VOLVER },
    { nombre: "Nuevo destino (otra dirección)", significa: "El cliente pide que se lo lleven a otra dirección.", quien: "tienda", como: "Dar la dirección nueva completa y con referencia. Tiene que ser de la misma ciudad.", noHacer: SOLO_VOLVER },
    { nombre: "Cliente solicita retirar en CS", significa: "Está en una oficina de Servientrega para que lo retire. El estado solo cambia cuando se entrega o se devuelve.", quien: "tienda", como: RETIRO_SE, noHacer: SOLO_VOLVER },
    { nombre: "En ruta a concesión", significa: "Va a una oficina aliada para que el cliente lo retire.", quien: "tienda", como: RETIRO_SE, noHacer: SOLO_VOLVER },
    { nombre: "Para retiro en agencia Servientrega / ingresando a concesión", significa: "Ya está en la oficina para que el cliente lo retire.", quien: "tienda", como: RETIRO_SE, noHacer: SOLO_VOLVER },
    { nombre: "Destinatario no cancela C.O.D.", significa: "No pagó el valor de la guía.", quien: "tienda", como: "Confirmar que tiene el valor exacto en efectivo y acordar la entrega en máximo 2 días.", noHacer: SOLO_VOLVER },
    { nombre: "Solicitar cita previa", significa: "No dejaron entrar al repartidor: hay que acordar la visita.", quien: "tienda", como: "Acordar con el cliente la fecha, máximo en 2 días.", noHacer: SOLO_VOLVER },
    { nombre: "Zona de alto riesgo / zona peligrosa", significa: "El repartidor no puede entrar al sector.", quien: "tienda", como: "Acordar un punto de encuentro o mandarlo a la oficina más cercana, máximo en 24 horas.", noHacer: SOLO_VOLVER },
    { nombre: "Le enviaron con un precio que no es", significa: "Dice que el valor no es el acordado.", quien: "tienda", como: "Confirmar si lo recibe con el valor de la guía, porque ese valor no se cambia. Hay 2 días; si no, se devuelve.", noHacer: SOLO_VOLVER },
    { nombre: "Pedido en desacuerdo (no es lo que pidió)", significa: "Dice que el producto no es el que pidió.", quien: "tienda", como: "Hablar con el cliente y confirmar si lo recibe, máximo en 24 horas; si no, se devuelve.", noHacer: SOLO_VOLVER },
    { nombre: "No contesta las llamadas", significa: "Lo llamaron antes de ir y no contestó.", quien: "tienda", como: RECIBE_24, noHacer: SOLO_VOLVER },
  ],
};

const GI_FECHA = "Hablar con el cliente y escribir la nueva fecha y que sí recibe, en máximo 50 letras. Si no lo quiere, pedir la devolución al remitente.";
const GI_NO = "Poner una fecha sin haber hablado con el cliente.";
const operativa = (nombre: string, significa: string): Novedad => ({ nombre, significa, quien: "transportadora", como: "La maneja Gintracom. Igual conviene escribirle al cliente para que reciba.", noHacer: NO_RESPONDER });
const GINTRACOM: Diccionario = {
  id: "gintracom-ec-dropi", transportadora: "Gintracom", pais: "Ecuador", fuente,
  plazos: ["3 intentos de entrega.", "La respuesta tiene máximo 50 letras: resuma la de abajo.", "No tiene retiro en oficina.", "Cancela la guía si no se despacha en 7 días."],
  estados: [
    ...PRIMEROS, ["Cancelado por transportadora", "La guía se generó para un lugar sin cobertura."], RECHAZADA, ["Packing", "La están alistando. Ya no se puede anular: si el cliente no la quiere, se va a devolución."],
    ["En bodega origen", "Recogida: está en la bodega de la transportadora."], ["En reparto", "Viaja a otra ciudad."], ...NOV, ...FIN, ["Devolución entregada a origen", "Ya volvió al remitente."], ["Indemnización", "La transportadora la paga por robo o pérdida."],
  ],
  novedades: [
    { nombre: "Dirección de destinatario incompleta o incorrecta y no hay respuesta del cliente", significa: "Falta dirección para llegar y el cliente no contesta.", quien: "tienda", como: "Escribir solo la dirección correcta, en máximo 50 letras.", noHacer: SOLO_VOLVER },
    { nombre: "Número telefónico incorrecto", significa: "El teléfono no sirve.", quien: "tienda", como: "Escribir solo el número correcto o uno nuevo.", noHacer: SOLO_VOLVER },
    { nombre: "Destinatario no contesta llamadas ni WhatsApp", significa: "Lo llamaron y le escribieron, sin respuesta.", quien: "tienda", como: GI_FECHA, noHacer: SOLO_VOLVER },
    { nombre: "Destinatario agenda fecha y hora de entrega y ya no contesta", significa: "Tenía cita y no respondió.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Destinatario indica que desea más información del producto para recibirlo", significa: "Tiene dudas antes de recibir.", quien: "tienda", como: `Resolverle las dudas. ${GI_FECHA}`, noHacer: GI_NO },
    { nombre: "Destinatario indica que está inconforme con el producto (no recibe)", significa: "No le gustó y no lo recibió.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Destinatario indica que la mercancía está incompleta", significa: "Dice que falta algo.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Destinatario indica que le vendieron producto con instalación", significa: "Quiere que se lo instalen, y la transportadora no instala.", quien: "tienda", como: `Aclararle cómo se instala. ${GI_FECHA}`, noHacer: GI_NO },
    { nombre: "Destinatario indica que no es el producto que solicitó", significa: "Dice que no es lo que pidió.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Destinatario indica que no es el valor acordado", significa: "No está de acuerdo con el valor.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Destinatario indica que valor a recaudar es incorrecto", significa: "Dice que el valor de la guía está mal.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Destinatario indica que no ha comprado ningún producto / desconoce el pedido", significa: "Dice que no pidió nada.", quien: "tienda", como: `Recordarle qué pidió. ${GI_FECHA}`, noHacer: GI_NO },
    { nombre: "Destinatario indica que no recibe si no le envían primero la factura de venta", significa: "Pide la factura antes de recibir.", quien: "tienda", como: `Enviarle la factura. ${GI_FECHA}`, noHacer: GI_NO },
    { nombre: "Destinatario indica que no tiene el dinero para realizar el pago del recaudo", significa: "No tenía con qué pagar.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Destinatario indica que se encuentra fuera de la ciudad / de viaje o vacaciones", significa: "No está en la ciudad.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Destinatario indica que ya no desea el producto", significa: "Ya no lo quiere.", quien: "tienda", como: `${GI_FECHA} Guarde la prueba de que sí va a recibir.`, noHacer: GI_NO },
    { nombre: "Destinatario indica que ya recibió el producto (repetido)", significa: "Dice que ya le llegó.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Destinatario no se encuentra en el lugar de la entrega", significa: "Fueron y no estaba.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "No conocen destinatario en dirección de destino", significa: "Preguntaron y nadie lo conoce.", quien: "tienda", como: GI_FECHA, noHacer: GI_NO },
    { nombre: "Zona peligrosa, se solicita punto de encuentro con cliente y no acepta", significa: "No pueden entrar y el cliente no aceptó otro lugar.", quien: "tienda", como: "Acordar con el cliente un punto de encuentro y la fecha, en máximo 50 letras.", noHacer: GI_NO },
    operativa("Destinatario reprograma fecha de entrega (cita)", "El cliente ya acordó otro día con Gintracom."),
    operativa("Se realiza visita a destinatario, reprograma fecha de entrega", "Fueron, no podía recibir y quedó otro día."),
    operativa("Destinatario solicita cambio de dirección", "El cliente ya le dio a Gintracom otra dirección de la misma ciudad."),
    { nombre: "Fuera de cobertura, no coincide la ciudad real destino con la ciudad ingresada", significa: "La dirección es de otra ciudad.", quien: "transportadora", como: "Se devuelve: no la mandan a otra ciudad. Cree una guía nueva con la ciudad correcta.", noHacer: NO_RESPONDER },
    operativa("Mercancía con avería en reparto. Indemnización", "Se dañó en el reparto y la indemniza Gintracom."),
    operativa("Mercancía hurtada en reparto (robo). Indemnización", "La robaron en el reparto. El diccionario habla de indemnización, pero la tabla de condiciones no la reconoce si el robo fue con violencia."),
    operativa("Obstrucción en la vía pública (retrasos)", "Derrumbes o árboles caídos."),
    operativa("Problemas de orden público", "Manifestaciones, vías cerradas o toque de queda."),
    operativa("Accidente en carretera (retrasos)", "Un accidente retrasó la ruta."),
  ],
};

const VELOCES: Diccionario = {
  id: "veloces-ec-dropi", transportadora: "Veloces", pais: "Ecuador", fuente,
  plazos: ["3 intentos de entrega.", "Entrega de 9:00 a. m. a 7:00 p. m.", "La nueva fecha, máximo en 24 horas; 2 días si el cliente reprogramó.", "No tiene retiro en oficina."],
  estados: [...PRIMEROS, ["Guía generada", "Ya hay guía y se ve en Dropi."], RECHAZADA, ["En bodega origen", "Recogida: está en la bodega de la transportadora."], ["En ruta", "Viaja a otra ciudad."], ["En camino", "Sale a entrega."], ...NOV, ...FIN, ["Devolución al remitente", "Ya volvió al remitente."], ["Siniestro", "La robaron."], ["Incautado", "La retuvo la fuerza pública."]],
  novedades: [
    { nombre: "No contesta", significa: "No encuentran la ubicación, lo llamaron y no contestó.", quien: "tienda", como: `${RECIBE_24} Dar dos teléfonos.`, noHacer: SIN_HABLAR },
    { nombre: "No hay quién reciba", significa: "No había nadie o estaba cerrado.", quien: "tienda", como: `${RECIBE_24} Puede ser un familiar: poner nombre y teléfono.`, noHacer: SIN_HABLAR },
    { nombre: "Cliente se niega a recibir / no desea recibir", significa: "El cliente no aceptó el pedido.", quien: "tienda", como: `Dejar claro que sí va a recibir. ${RECIBE_24}`, noHacer: "Responder sin hablar con el cliente, o escribir solo “volver a ofrecer” o “dirección correcta”." },
    { nombre: "Cliente fuera de la ciudad / de viaje o vacaciones", significa: "No está en la ciudad.", quien: "tienda", como: `${RECIBE_24} Puede recibir un familiar.`, noHacer: SIN_HABLAR },
    { nombre: "No conocen al destinatario", significa: "En esa dirección no conocen al cliente.", quien: "tienda", como: "Revisar ciudad y dirección, y decir por quién preguntar.", noHacer: SIN_HABLAR },
    { nombre: "Dirección incompleta", significa: "La dirección no aparece o le falta algo.", quien: "tienda", como: DIRECCION, noHacer: SOLO_VOLVER },
    { nombre: "Faltan datos para entrega", significa: "La guía no trae los datos completos del cliente.", quien: "tienda", como: DIRECCION, noHacer: SOLO_VOLVER },
    { nombre: "Número de celular incorrecto", significa: "El celular no marca o no timbra.", quien: "tienda", como: "Conseguir el número correcto y confirmar que contesta.", noHacer: SOLO_VOLVER },
    { nombre: "No tiene dinero", significa: "No tenía el dinero o quería pagar por otro medio.", quien: "tienda", como: EFECTIVO, noHacer: SIN_HABLAR },
    { nombre: "Fuera de cobertura", significa: "No llegan a esa dirección.", quien: "tienda", como: "Dar otra dirección de la misma ciudad que sí cubran. Las condiciones de Dropi dicen que Veloces no tiene retiro en oficina.", noHacer: "Escribir “volver a ofrecer”: ya avisaron que no llegan." },
    { nombre: "Pedido duplicado (repetido)", significa: "Dice que otra transportadora ya le entregó.", quien: "tienda", como: "Confirmar si de verdad lo recibió. Si no lo quiere, pedir la devolución.", noHacer: SOLO_VOLVER },
    { nombre: "Pedido cancelado", significa: "El cliente dice que lo canceló.", quien: "tienda", como: "Confirmar si lo canceló o si todavía lo quiere.", noHacer: SOLO_VOLVER },
    { nombre: "Difícil acceso", significa: "No dejaron entrar al repartidor.", quien: "tienda", como: "Acordar con el cliente un punto de encuentro.", noHacer: SOLO_VOLVER },
    { nombre: "Zona de alto riesgo / zona peligrosa", significa: "El repartidor no puede entrar al sector.", quien: "tienda", como: "Acordar con el cliente un punto de encuentro.", noHacer: SOLO_VOLVER },
    { nombre: "Catástrofe natural (retrasos por clima)", significa: "El clima o un evento natural no deja llegar.", quien: "tienda", como: "Avisar al cliente que la entrega se demora un día.", noHacer: "Prometer la entrega para ese mismo día." },
    { nombre: "Desea abrir el pedido (inventario)", significa: "Lo abrió, no le gustó y no lo recibió.", quien: "tienda", como: "Hablar con el cliente y confirmar que lo recibe y paga el total.", noHacer: SOLO_VOLVER },
    { nombre: "Fuera de horario de entrega", significa: "Se acordó una hora muy tarde.", quien: "tienda", como: "Explicarle que entregan de 9:00 a. m. a 7:00 p. m. y acordar un día, máximo en 2 días.", noHacer: SOLO_VOLVER },
    { nombre: "Reprograma entrega (cita)", significa: "El cliente le dijo al repartidor qué día recibe.", quien: "tienda", como: "Confirmar el día con el cliente y escribirlo, máximo en 2 días.", noHacer: SOLO_VOLVER },
    { nombre: "Desconfianza del producto", significa: "Preguntó por el producto y el repartidor no sabía responder.", quien: "tienda", como: "Resolverle las dudas rápido y confirmar si recibe; si no, pedir la devolución.", noHacer: SOLO_VOLVER },
  ],
};

const UR_FECHA = "Hablar con el cliente, confirmar que sí recibe y escribir la nueva fecha. Si no lo quiere, pedir la devolución al remitente.";
const URBANO: Diccionario = {
  id: "urbano-ec-dropi", transportadora: "Urbano", pais: "Ecuador", fuente,
  plazos: ["2 intentos de entrega.", "La nueva fecha no puede pasar de 24 horas.", "Sin solución en 36 horas, pasa a devolución.", "En oficina, retírelo en 5 días; la tabla de condiciones dice 7, o 4 si ya hubo un intento."],
  estados: [
    ...PRIMEROS, ["Guía generada / Solicitud de servicio", "La guía ya se creó en Urbano."], ["Guía anulada / Rechazada / Documento faltante", RECHAZADA[1]], ["Admitido en origen / Arribo en origen", "Entró a la transportadora."],
    ["Despachadas a su destino / Despachado a destino", "Viaja a la ciudad de destino."], ["Arribado en destino", "Llegó a la ciudad de destino."], ["Salió a ruta", "Sale a entrega."], ["Novedad / Visitado", "Fueron y no se pudo entregar: la tienda tiene que gestionarla."],
    ["Incidencia en ruta", "Retraso por algo externo: vías cerradas o derrumbes."], ["Entregado", "Entregada al cliente."], ["Devolución / Devolución al shipper", "No se entregó y va de regreso."],
  ],
  novedades: [
    { nombre: "Dirección incorrecta - insuficiente", significa: "La dirección no aparece o no existe en esa ciudad.", quien: "tienda", como: `${DIRECCION} Hay 36 horas.`, noHacer: SIN_HABLAR },
    { nombre: "Cambio domicilio/trabajo (otra dirección, se trasladó)", significa: "Pide que se lo lleven a otra dirección.", quien: "tienda", como: "Dar la dirección nueva completa y con referencia. Tiene que ser de la misma ciudad.", noHacer: SOLO_VOLVER },
    { nombre: "No hay quién reciba", significa: "No había nadie o estaba cerrado.", quien: "tienda", como: `${RECIBE_24} Puede ser un familiar: poner nombre y teléfono.`, noHacer: SIN_HABLAR },
    { nombre: "Desconocido en el lugar / no lo conocen", significa: "En esa dirección no conocen al cliente.", quien: "tienda", como: `Revisar ciudad y dirección. ${RECIBE_24} Hay 36 horas.`, noHacer: SIN_HABLAR },
    { nombre: "Pedido por shipper", significa: "La tienda pidió la devolución.", quien: "transportadora", como: "No hay que hacer nada: ya va de regreso." },
    { nombre: "Local cerrado", significa: "En la primera visita estaba cerrado.", quien: "tienda", como: `${RECIBE_24} También puede recibir un vecino que pague.`, noHacer: SIN_HABLAR },
    { nombre: "No desea recibir 3ra. persona", significa: "Quien estaba en el lugar no quiso recibirlo.", quien: "tienda", como: `${RECIBE_24} También puede recibir otra persona cercana que pague.`, noHacer: SOLO_VOLVER },
    { nombre: "No desea recibir titular", significa: "El cliente no aceptó el pedido.", quien: "tienda", como: `Dejar claro que sí va a recibir. ${RECIBE_24}`, noHacer: SIN_HABLAR },
    { nombre: "Anula/suspende compra", significa: "Ya no quiere el producto.", quien: "tienda", como: UR_FECHA, noHacer: SOLO_VOLVER },
    { nombre: "Destino incorrecto (es de otra ciudad)", significa: "La dirección es de otra ciudad.", quien: "transportadora", como: "Se devuelve de inmediato: no la mandan a otra ciudad. Cree una guía nueva con la ciudad correcta.", noHacer: SOLO_VOLVER },
    { nombre: "No dispone de habilitante", significa: "No tenía el dinero para pagar.", quien: "tienda", como: UR_FECHA, noHacer: SIN_HABLAR },
    { nombre: "No tiene medio de pago / sin dinero", significa: "No tenía el dinero o quería pagar por otro medio.", quien: "tienda", como: EFECTIVO, noHacer: SIN_HABLAR },
    { nombre: "Mercadería llegó dañada", significa: "El pedido llegó con daños.", quien: "plataforma", como: "Abrir el reclamo en Dropi con la factura, en las primeras 24 horas." },
    { nombre: "Extraviado/robado", significa: "Se perdió o lo robaron en el reparto.", quien: "plataforma", como: "No se soluciona como novedad. Si fue robo, abrir el reclamo en Dropi con la factura en 24 horas; si se extravió, entra a auditoría." },
    { nombre: "Cliente fallecido", significa: "Informan que el cliente falleció.", quien: "tienda", como: "Preguntar si un familiar lo recibe, en máximo 2 días; si no, pedir la devolución.", noHacer: SOLO_VOLVER },
    { nombre: "Entrega incompleta", significa: "Dice que falta algo.", quien: "tienda", como: UR_FECHA, noHacer: SOLO_VOLVER },
    { nombre: "No hizo compra / desconoce el pedido", significa: "Dice que no pidió nada.", quien: "tienda", como: `Recordarle qué pidió. ${UR_FECHA}`, noHacer: SOLO_VOLVER },
    { nombre: "No conforme con mercadería", significa: "No le gustó el producto.", quien: "tienda", como: UR_FECHA, noHacer: SIN_HABLAR },
    { nombre: "Ya recibió mercadería (repetido)", significa: "Dice que ya le llegó.", quien: "tienda", como: UR_FECHA, noHacer: SOLO_VOLVER },
    { nombre: "No retira de Urbano", significa: "Está en la oficina y el cliente no ha ido.", quien: "tienda", como: "Hablar con el cliente y escribir en qué oficina y qué día lo retira. Si va otra persona, lleva copia de la cédula del titular.", noHacer: SOLO_VOLVER },
    { nombre: "No cobertura / inaccesible", significa: "No llegan a esa dirección.", quien: "tienda", como: "Avisar al cliente y acordar que lo retire en una oficina en máximo 5 días, o dar otra dirección de la misma ciudad.", noHacer: "Escribir “volver a ofrecer”: ya avisaron que no llegan." },
    { nombre: "Cliente de viaje / vacaciones", significa: "No está en la ciudad.", quien: "tienda", como: UR_FECHA, noHacer: SIN_HABLAR },
    { nombre: "Zona peligrosa", significa: "El repartidor no puede entrar al sector.", quien: "tienda", como: "Acordar con el cliente un punto de encuentro y la fecha.", noHacer: SOLO_VOLVER },
    { nombre: "No firma documento habilitante", significa: "Dropi la nombra pero no la explica.", quien: "tienda", como: "Preguntarle al cliente qué pasó y confirmar si recibe.", noHacer: SOLO_VOLVER },
  ],
};

export const DICCIONARIOS_EC_DROPI: Diccionario[] = [LAAR, SERVIENTREGA, GINTRACOM, VELOCES, URBANO];
