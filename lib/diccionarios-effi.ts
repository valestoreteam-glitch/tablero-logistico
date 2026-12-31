// Diccionarios de estados y novedades que publica Effi por país (hojas "Estatus y novedades", leídas el 29 de diciembre de 2026), resumidos.
// Los de Envía, Coordinadora, Servientrega y Domina de Colombia ya estaban en diccionarios-co.ts.
import type { Diccionario, Novedad } from "@/lib/novedad-tipos";

const fuente = (t: string) => `Effi, diccionario de estados y novedades de ${t}`;
const NO_RESPONDER = "Responder la novedad: la transportadora la resuelve.";
const SIN_HABLAR = "Pedir “volver a ofrecer” sin haber hablado con el cliente.";
const MISMOS_DATOS = "Responder con los mismos datos.";

const INTER: Diccionario = {
  id: "interrapidisimo", transportadora: "Interrapidísimo", pais: "Colombia", fuente: fuente("Colombia"),
  plazos: [
    "2 intentos de entrega.",
    "Primero llama la transportadora al cliente; lo que se hable en esa llamada manda sobre lo que se responda en el panel.",
    "Si el cliente rechaza el pedido o no paga, puede devolverlo de una vez, sin llamar: hay que actuar el mismo día.",
  ],
  estados: [
    ["Admitida", "Guía creada; aún no recogen el paquete."],
    ["Centro acopio", "En bodega de origen o de destino."],
    ["Tránsito nacional", "Viaja entre ciudades principales."],
    ["Tránsito regional", "Viaja entre municipios de una misma zona."],
    ["Tránsito urbano", "Viaja dentro del área metropolitana."],
    ["Distribución / Reparto", "En la ciudad de destino, en proceso de entrega."],
    ["Intento de entrega / Reenvío", "Tuvo novedad y vuelve a salir."],
    ["Telemercadeo", "La transportadora está llamando al cliente para resolver la novedad."],
    ["Reclame en oficina", "Listo para que el cliente lo recoja en una oficina autorizada."],
    ["Auditoría / En investigación", "Revisan un reclamo ya radicado."],
    ["Indemnización", "Siniestro aprobado para pago."],
    ["Entregada / Digitalizada", "Entregada; falta el cierre."],
    ["Devolución regional / Devolución ratificada", "Va de regreso; falta el cierre."],
    ["Archivada", "Guía cerrada, entregada o devuelta. Es el estado con el que se paga el recaudo."],
  ],
  novedades: [
    { nombre: "Dirección errada / dirección incompleta", significa: "Faltan datos: apartamento, torre, local, piso o barrio.", quien: "tienda", como: "Pedir la dirección completa con barrio, ciudad y punto de referencia.", noHacer: MISMOS_DATOS },
    { nombre: "Dirección errada / dirección no existe", significa: "La dirección no se encuentra.", quien: "tienda", como: "Confirmar la dirección con el cliente; si es la misma, agregar puntos de referencia y quién recibe.", noHacer: MISMOS_DATOS },
    { nombre: "Dirección errada / no corresponde la ciudad destino", significa: "La dirección es de otra ciudad.", quien: "tienda", como: "Confirmar la ciudad con el cliente y corregir los datos.", noHacer: SIN_HABLAR },
    { nombre: "Otros / residente ausente", significa: "No había quien recibiera, en la casa o en la agencia.", quien: "tienda", como: "Acordar con el cliente qué día puede recibir.", noHacer: SIN_HABLAR },
    { nombre: "Otros / vacaciones", significa: "El cliente está de viaje.", quien: "tienda", como: "Acordar la fecha en que puede recibir.", noHacer: SIN_HABLAR },
    { nombre: "Rehusado / se negó a recibir", significa: "El cliente no quiso el pedido. Puede devolverse de una vez.", quien: "tienda", como: "Hablar con el cliente el mismo día. Si lo quiere, decir cuándo recibe; si no, devolver.", noHacer: SIN_HABLAR },
    { nombre: "Rehusado / no pagaron producto contrapago", significa: "No pagaron el recaudo. Puede devolverse de una vez.", quien: "tienda", como: "Confirmar el valor y el día en que tendrá el efectivo.", noHacer: SIN_HABLAR },
    { nombre: "Desconocido / destinatario desconocido", significa: "En la dirección no conocen al cliente.", quien: "tienda", como: "Confirmar dirección, teléfono y nombre de quien recibe.", noHacer: SIN_HABLAR },
    { nombre: "No reside / cambio de domicilio", significa: "El cliente ya no vive ahí o el inmueble está desocupado.", quien: "tienda", como: "Pedir la dirección nueva completa.", noHacer: SIN_HABLAR },
    { nombre: "No reside / fallecido", significa: "La persona falleció.", quien: "tienda", como: "Pedir la devolución al remitente.", noHacer: "Volver a ofrecer o reenviar a otra persona." },
    { nombre: "Otros / cambiar nueva dirección de entrega", significa: "Piden entregar en otra dirección.", quien: "tienda", como: "Confirmar con el cliente la dirección nueva, en la misma ciudad.", noHacer: SIN_HABLAR },
    { nombre: "Otros / no reclamado en oficina", significa: "El cliente no recogió el paquete.", quien: "tienda", como: "Contactar al cliente para que pase por él.", noHacer: "Responder “volver a ofrecer”." },
    { nombre: "Otros / a petición del remitente", significa: "La tienda pidió que le devuelvan el paquete.", quien: "tienda", como: "Confirmar que se devuelve." },
    { nombre: "Rehusado / contenido incompleto (hurto)", significa: "Llegó incompleto.", quien: "transportadora", como: "La resuelve la transportadora. Si hay pérdida, radicar el reclamo a tiempo.", noHacer: NO_RESPONDER },
    { nombre: "Rehusado / averiado", significa: "Llegó dañado.", quien: "transportadora", como: "La resuelve la transportadora. Si hay daño, radicar el reclamo con fotos.", noHacer: NO_RESPONDER },
    { nombre: "Otros / envío cruzado (trocado)", significa: "El contenido no es el de la guía.", quien: "transportadora", como: "La resuelve la transportadora.", noHacer: NO_RESPONDER },
    { nombre: "Otros / manifestación, orden público o bloqueo de calles", significa: "No pudieron pasar.", quien: "transportadora", como: "La transportadora vuelve a ofrecer.", noHacer: NO_RESPONDER },
    { nombre: "Otros / incautado o revisión por autoridades (DIAN)", significa: "Las autoridades retuvieron el paquete.", quien: "transportadora", como: "La lleva la transportadora.", noHacer: NO_RESPONDER },
  ],
};

const TCC: Diccionario = {
  id: "tcc", transportadora: "TCC", pais: "Colombia", fuente: fuente("Colombia"),
  plazos: ["5 días hábiles para responder la novedad.", "3 intentos de entrega.", "Si no lo reclaman en la oficina, ya viene devuelto y no se puede ofrecer más."],
  estados: [
    ["Sin recibir", "Guía creada; TCC aún no la tiene."],
    ["Importada / Digitada", "Registrada en el sistema de TCC."],
    ["Recogida", "TCC la recogió y va a su bodega de origen."],
    ["En despacho / Relacionada", "Lista para viajar o ya relacionada desde origen."],
    ["En traslado nacional", "Viaja a la regional de destino."],
    ["En recibo", "Llegó a la regional de destino."],
    ["En distribución", "Salió a reparto."],
    ["Entregada a conexiones", "La reparte un tercero."],
    ["En continuación / Reemplazada", "Sigue con otro número de guía."],
    ["Cumplido con devolución parcial", "El cliente recibió y devolvió algunas unidades."],
    ["Entregada", "Entregada al cliente."],
    ["En devolución", "Vuelve al remitente con otro número de guía."],
    ["Mercancía retenida por la DIAN", "La tienen las autoridades."],
    ["Mercancía en proceso de indemnización / Indemnización pagada", "Reclamo en validación, o ya pagado."],
    ["Anulada", "TCC anuló la guía."],
  ],
  novedades: [
    { nombre: "Información incompleta o errada del destinatario", significa: "Falta apartamento, barrio o nombre de la unidad.", quien: "tienda", como: "Pedir la dirección completa con barrio.", noHacer: "Responder solo “volver a ofrecer”." },
    { nombre: "Dirección errada", significa: "La nomenclatura no marca. Puede pasar en la calle o antes de salir a reparto.", quien: "tienda", como: "Pedir la dirección completa con barrio y referencia.", noHacer: "Responder solo “volver a ofrecer”." },
    { nombre: "No cancela valor de producto", significa: "No pagó el recaudo.", quien: "tienda", como: "Confirmar si lo recibe y cuándo tiene el efectivo; si no, devolver.", noHacer: SIN_HABLAR },
    { nombre: "No le interesa la mercancía o cancela pedido", significa: "El cliente ya no lo quiere.", quien: "tienda", como: "Hablar con el cliente: si lo recibe, escribirlo con la dirección completa; si no, devolver.", noHacer: SIN_HABLAR },
    { nombre: "No se encuentra el destinatario o no hay nadie en la dirección", significa: "Fueron y no había quien recibiera.", quien: "tienda", como: "Acordar fecha y hora con el cliente.", noHacer: SIN_HABLAR },
    { nombre: "Local cerrado", significa: "El lugar de entrega estaba cerrado.", quien: "tienda", como: "Confirmar cuándo abre o dar otra dirección de la ciudad.", noHacer: SIN_HABLAR },
    { nombre: "Recibe en fecha u horario específico / requiere cita previa", significa: "El cliente pidió un día u hora.", quien: "tienda", como: "Confirmar la fecha con el cliente y escribirla.", noHacer: SIN_HABLAR },
    { nombre: "Requiere inventario", significa: "Quiere abrir antes de recibir.", quien: "tienda", como: "Explicar que se entrega sellado; si no acepta, devolver.", noHacer: SIN_HABLAR },
    { nombre: "No conocen al destinatario o al remitente", significa: "Los datos no coinciden o no reconocen a la tienda.", quien: "tienda", como: "Confirmar los datos y contarle al cliente qué pedido es.", noHacer: SIN_HABLAR },
    { nombre: "Cliente autoriza entrega en centro de operación", significa: "Quiere reclamar en una oficina de TCC.", quien: "tienda", como: "Confirmar y escribir la oficina y los datos de quien reclama. Solo las oficinas principales reciben recaudo." },
    { nombre: "No suministra información solicitada por TCC", significa: "TCC llamó y el cliente no quiso dar los datos.", quien: "tienda", como: "Hablar con el cliente y responder con los datos completos.", noHacer: SIN_HABLAR },
    { nombre: "Pedido repetido: ya lo recibió antes", significa: "El cliente dice que ya le llegó.", quien: "tienda", como: "Confirmar si recibió el primero. Si es repetido, devolver.", noHacer: SIN_HABLAR },
    { nombre: "Cliente no reclamó en centro de operación", significa: "Se venció en la oficina y ya viene devuelto.", quien: "transportadora", como: "No se responde: ya no hay más intentos." },
  ],
};

export const DICCIONARIOS_EFFI_CO = [INTER, TCC];

// Gintracom usa el mismo diccionario en Ecuador y en República Dominicana.
const NOVEDADES_GINTRACOM: Novedad[] = [
  { nombre: "Dirección incompleta o incorrecta y no hay respuesta del cliente", significa: "Faltan datos y el cliente no contestó. Se puede responder desde el primer día.", quien: "tienda", como: "Hablar con el cliente y escribir una dirección válida, de máximo 50 letras.", noHacer: MISMOS_DATOS },
  { nombre: "Número telefónico incorrecto", significa: "El teléfono de la guía no sirve. Se puede responder desde el primer día.", quien: "tienda", como: "Escribir el número correcto.", noHacer: MISMOS_DATOS },
  { nombre: "Destinatario no contesta llamadas ni WhatsApp", significa: "Le escribieron y llamaron, sin respuesta.", quien: "tienda", como: "Contactar al cliente, revisar el número y pedirle que le responda a la transportadora.", noHacer: SIN_HABLAR },
  { nombre: "Agendó fecha y hora de entrega y ya no contesta", significa: "Tenía cita, fueron y no respondió.", quien: "tienda", como: "Confirmar día y jornada con el cliente y pedir otro intento.", noHacer: SIN_HABLAR },
  { nombre: "No tiene el dinero para pagar el recaudo", significa: "No tenía con qué pagar. Hacen un segundo intento.", quien: "tienda", como: "Confirmar el valor y el día en que tendrá el efectivo.", noHacer: SIN_HABLAR },
  { nombre: "Ya no desea el producto / inconforme con el producto (no recibe)", significa: "Lo rechazó. Hacen un segundo ofrecimiento por si cambia de parecer.", quien: "tienda", como: "Llamar al cliente para un tercer ofrecimiento. Hay plazo hasta el día 9.", noHacer: SIN_HABLAR },
  { nombre: "No ha comprado ningún producto", significa: "Dice que no pidió nada.", quien: "tienda", como: "Recordarle qué pidió; si acepta, coordinar otra entrega.", noHacer: SIN_HABLAR },
  { nombre: "Desea más información del producto para recibirlo", significa: "Tiene dudas antes de recibir.", quien: "tienda", como: "Resolverle las dudas y pedir otro intento.", noHacer: SIN_HABLAR },
  { nombre: "Se encuentra fuera de la ciudad", significa: "Está de viaje. Si da una fecha dentro del plazo, coordinan.", quien: "tienda", como: "Confirmar día y jornada con el cliente.", noHacer: SIN_HABLAR },
  { nombre: "Zona peligrosa y no acepta punto de encuentro", significa: "No pueden entrar y el cliente no aceptó otro lugar.", quien: "tienda", como: "Acordar con el cliente un punto de encuentro.", noHacer: SIN_HABLAR },
  { nombre: "Mercancía incompleta / no es el producto que solicitó", significa: "Lo que llegó no es lo que pidió.", quien: "plataforma", como: "Si empacó la bodega de Effi, pedir el cambio al asesor. Si salió de otra bodega, se devuelve." },
  { nombre: "Fuera de cobertura / no coincide la ciudad de destino", significa: "No llegan a esa ubicación.", quien: "transportadora", como: "Pasa a devolución. No se responde." },
  { nombre: "Solicita cambio de dirección", significa: "El cliente ya le dio otra dirección a la transportadora.", quien: "transportadora", como: "La coordina la transportadora.", noHacer: NO_RESPONDER },
  { nombre: "Reprograma fecha de entrega", significa: "El cliente ya acordó otro día con la transportadora.", quien: "transportadora", como: "La coordina la transportadora.", noHacer: NO_RESPONDER },
  { nombre: "Avería o hurto en reparto (indemnización)", significa: "Se dañó o lo robaron estando con la transportadora.", quien: "transportadora", como: "Aplica indemnización: hacer seguimiento con el asesor de Effi." },
  { nombre: "Vía obstruida, accidente u orden público", significa: "No pudieron pasar.", quien: "transportadora", como: "La transportadora vuelve a intentar.", noHacer: NO_RESPONDER },
];
const gintracom = (pais: string): Diccionario => ({
  id: `gintracom-${pais}`, transportadora: "Gintracom", pais, fuente: fuente(pais),
  plazos: [
    "Los primeros 5 días desde el primer reparto la transportadora intenta sola; al día 6 pide instrucciones a la tienda.",
    "La gestión dura 9 días; después se devuelve, y puede tardar hasta 15 días en llegar a la bodega de origen.",
    "Effi da 3 días hábiles para responder la novedad. 3 intentos de entrega.",
  ],
  estados: [
    ["Generado", "Guía creada."], ["Packing", "Ya está empacada."], ["En tránsito", "Va a la bodega de la transportadora."], ["En reparto", "Salió a entrega."],
    ["Novedad", "No lograron entregar; los primeros 5 días siguen intentando solos."], ["Devolución", "Pasaron 9 días sin entrega: empieza el regreso."],
    ["Devolución en tránsito", "Va hacia la bodega de origen."], ["Devolución entregada a origen", "Ya volvió: se puede sumar al inventario."], ["Indemnización", "Guía cerrada por indemnización."], ["Entregada", "Entregada al cliente."],
  ],
  novedades: NOVEDADES_GINTRACOM,
});

const SERVIENTREGA_EC: Diccionario = {
  id: "servientrega-ec", transportadora: "Servientrega", pais: "Ecuador", fuente: fuente("Ecuador"),
  plazos: ["3 días hábiles para responder la novedad.", "3 intentos de entrega.", "Si no se entrega, lo guarda hasta 7 días en una oficina."],
  estados: [
    ["Generada Effi / Alistada / Empacada", "Guía creada; aún no la recogen."], ["Recolectado", "Lo recogieron en la tienda o en la oficina."], ["Ingresando de recolección", "Llegó a la bodega principal."],
    ["En ruta a centro logístico / Traslado a centro logístico", "Va a la bodega que cubre la dirección."], ["Inventario en centro logístico", "En bodega, ya ubicado."], ["Ingresando operativo / Embarcando a vehículo de operativo", "Va en el camión que viaja a provincia."],
    ["En ruta a concesión / Embarcando vehículo de concesión", "Va a una ciudad alejada, con un aliado."], ["Embarcando a vehículo de distribución", "En el vehículo que cubre la dirección."], ["En distribución a cliente", "En camino a la casa del cliente."],
    ["En distribución para entrega en agencia / Ingresando en agencia", "Va a la agencia de retiro, o ya llegó."], ["Ingreso a confirmación centro logístico", "Están verificando los datos."], ["Devuelto de CS", "No lo retiraron en la agencia y lo devuelven."],
    ["Reportado entregado / Certificación de prueba de entrega", "Entregado."], ["Asignado a compensaciones", "Averiado o imposible de entregar: pasa a indemnización."], ["Devolución al remitente", "Volvió a la bodega de origen."],
  ],
  novedades: [
    { nombre: "Cerrado", significa: "El lugar estaba cerrado.", quien: "tienda", como: "Acordar fecha y hora con el cliente.", noHacer: SIN_HABLAR },
    { nombre: "Cerrado segunda vez", significa: "Fueron dos veces y no había quien recibiera.", quien: "tienda", como: "Confirmar que estará, o pasar el paquete a una oficina.", noHacer: SIN_HABLAR },
    { nombre: "No hay quien reciba", significa: "Servientrega vuelve sola al día siguiente.", quien: "transportadora", como: "No hacer nada.", noHacer: NO_RESPONDER },
    { nombre: "Cliente solicita retirar en CS", significa: "El cliente lo recoge en una oficina.", quien: "tienda", como: "Avisarle la oficina, el valor y hasta cuándo lo guardan.", noHacer: "Pedir “volver a ofrecer”." },
    { nombre: "Se trasladó / cambio de dirección", significa: "Ya no vive ahí.", quien: "tienda", como: "Pedir la dirección nueva completa.", noHacer: SIN_HABLAR },
    { nombre: "No lo conocen", significa: "En la dirección no conocen al cliente.", quien: "tienda", como: "Confirmar ciudad, dirección y quién recibe.", noHacer: SIN_HABLAR },
    { nombre: "Faltan datos en dirección", significa: "La dirección está incompleta.", quien: "tienda", como: "Completar la dirección y decir quién recibe.", noHacer: MISMOS_DATOS },
    { nombre: "Dirección incorrecta", significa: "La calle o el número no coinciden.", quien: "tienda", como: "Confirmar la dirección; si es la misma, agregar referencias.", noHacer: MISMOS_DATOS },
    { nombre: "Titular se negó a recibir", significa: "No quiere el pedido.", quien: "tienda", como: "Intentar cerrar la venta; si no, devolver.", noHacer: SIN_HABLAR },
    { nombre: "Solicitar cita previa", significa: "Hay que acordar el día.", quien: "tienda", como: "Confirmar día y jornada, máximo 5 días.", noHacer: SIN_HABLAR },
    { nombre: "Destinatario no cancela C.O.D.", significa: "No tenía el dinero.", quien: "tienda", como: "Confirmar el valor y el día en que tendrá el efectivo.", noHacer: SIN_HABLAR },
    { nombre: "Zona de alto riesgo (zona roja)", significa: "No pueden entrar.", quien: "tienda", como: "Pedir otra dirección de la misma ciudad o dejarlo en oficina.", noHacer: "Pedir “volver a ofrecer” sin datos nuevos." },
    { nombre: "Destino fuera de cobertura", significa: "No llegan a esa dirección.", quien: "tienda", como: "Dar una dirección urbana cercana que sí cubran.", noHacer: "Pedir “volver a ofrecer”." },
    { nombre: "Mal zonificado", significa: "Salió en la ruta equivocada.", quien: "transportadora", como: "No hacer nada.", noHacer: NO_RESPONDER },
    { nombre: "Distribución reprogramada", significa: "No alcanzaron; vuelven al día siguiente.", quien: "transportadora", como: "No hacer nada.", noHacer: NO_RESPONDER },
    { nombre: "Desaplicado", significa: "La guía nunca ingresó o está anulada.", quien: "transportadora", como: "No hacer nada. Si el paquete sí se entregó, reclamar con la relación de despacho." },
    { nombre: "Condiciones climatológicas adversas", significa: "Retraso por clima.", quien: "transportadora", como: "Avisar al cliente. No se puede cambiar de ciudad." },
  ],
};

const LAAR: Diccionario = {
  id: "laarcourier", transportadora: "Laarcourier", pais: "Ecuador", fuente: fuente("Ecuador"),
  plazos: ["3 días hábiles para responder la novedad.", "3 intentos de entrega.", "Parte de esta hoja de Effi copia textos de otras transportadoras: confirme los plazos con el asesor."],
  estados: [
    ["Pendiente", "Guía creada."], ["Empacada", "Lista para salir."], ["En tránsito", "Va hacia la ciudad de destino. En una devolución, vuelve al origen."], ["Zona de entrega", "En reparto. En una devolución, ya está por volver a la bodega."],
    ["Con novedad", "No lograron entregar: hay que revisar y responder."], ["En bodega", "En una devolución: se acabó la gestión y espera el regreso."], ["Entregado", "Entregado al cliente. En una devolución, entregado en la bodega de origen."],
    ["Siniestro", "Cerrada por indemnización."], ["Anulada", "No se despachó."],
  ],
  novedades: [
    { nombre: "No hay quién reciba", significa: "Nadie recibió. Según Effi, vuelven solos al día siguiente.", quien: "transportadora", como: "No responder. Avisar al cliente que esté pendiente." },
    { nombre: "Destinatario no desea recibir", significa: "No quiere el pedido.", quien: "tienda", como: "Intentar cerrar la venta; si no, devolver.", noHacer: SIN_HABLAR },
    { nombre: "Dirección incorrecta / insuficiente (incompleta)", significa: "No encuentran la dirección.", quien: "tienda", como: "Confirmar dirección, ciudad y referencia.", noHacer: MISMOS_DATOS },
    { nombre: "No contesta destinatario", significa: "Llamaron y no contestó.", quien: "tienda", como: "Contactar al cliente y acordar fecha y hora.", noHacer: SIN_HABLAR },
    { nombre: "Cambio de dirección", significa: "El cliente ya no está en esa dirección.", quien: "tienda", como: "Pedir la dirección nueva completa.", noHacer: SIN_HABLAR },
    { nombre: "No dinero / en bodega por no dinero", significa: "No tenía con qué pagar.", quien: "tienda", como: "Confirmar el valor y el día en que tendrá el efectivo.", noHacer: SIN_HABLAR },
    { nombre: "Destinatario desconocido", significa: "En la dirección no lo conocen.", quien: "tienda", como: "Confirmar ciudad, dirección y quién recibe.", noHacer: SIN_HABLAR },
    { nombre: "Cliente no retira de oficina", significa: "No lo recogió en la oficina.", quien: "tienda", como: "Contactar al cliente y confirmar si pasa por él.", noHacer: SIN_HABLAR },
    { nombre: "Fuera de cobertura", significa: "No llegan a esa dirección.", quien: "tienda", como: "Dar una dirección urbana cercana que sí cubran.", noHacer: "Pedir “volver a ofrecer”." },
    { nombre: "Zona peligrosa", significa: "No pueden entrar.", quien: "tienda", como: "Pedir otra dirección de la misma ciudad o dejarlo en oficina.", noHacer: "Pedir “volver a ofrecer” sin datos nuevos." },
    { nombre: "Destino cerrado", significa: "El lugar estaba cerrado.", quien: "tienda", como: "Acordar fecha y hora con el cliente.", noHacer: SIN_HABLAR },
    { nombre: "Fuerza mayor (orden público)", significa: "Disturbios, manifestaciones o difícil acceso.", quien: "transportadora", como: "La transportadora vuelve a ofrecer.", noHacer: NO_RESPONDER },
  ],
};

const CARGO_GT: Diccionario = {
  id: "cargo-expreso-gt", transportadora: "Cargo Expreso (CAEX)", pais: "Guatemala", fuente: fuente("Guatemala"),
  plazos: ["Con Effi hay 2 días hábiles para responder la novedad. Con Drop rige el plazo de Drop.", "3 intentos de entrega; al tercero se devuelve."],
  estados: [
    ["Sin recolectar", "Guía creada; aún no la recogen."], ["Ruta hacia bodega destino / En ruta bodega destino", "Va de la central a la bodega de destino."], ["Almacenado en bodega", "Se quedó en bodega o en agencia."],
    ["Ruta entrega final", "En camino al cliente."], ["Entregado", "Entregado al cliente."], ["Devolución", "Empezó el regreso."], ["Devolución entregado", "Ya volvió a la bodega de origen."],
  ],
  novedades: [
    { nombre: "002 Cliente no quiso recibir", significa: "Lo rechazó. Hacen un segundo ofrecimiento.", quien: "tienda", como: "Llamar al cliente para otro ofrecimiento.", noHacer: SIN_HABLAR },
    { nombre: "003 Cliente no tiene dinero", significa: "No tenía con qué pagar. Hacen un segundo intento.", quien: "tienda", como: "Confirmar el valor y el día en que tendrá el efectivo.", noHacer: SIN_HABLAR },
    { nombre: "004 Dirección no corresponde (incorrecta o incompleta)", significa: "La dirección no está completa o no coincide.", quien: "tienda", como: "Escribir una dirección válida, de máximo 50 letras, con quién recibe.", noHacer: MISMOS_DATOS },
    { nombre: "005 Nadie en casa (ausente)", significa: "No había quien recibiera.", quien: "tienda", como: "Acordar con el cliente qué día puede recibir.", noHacer: SIN_HABLAR },
    { nombre: "Cliente no llegó a punto de encuentro", significa: "No se presentó en el lugar acordado.", quien: "tienda", como: "Hablar con el cliente y acordar otra cita.", noHacer: SIN_HABLAR },
    { nombre: "Quiere abrir sin pagar (inventario)", significa: "Quiere ver el producto antes de pagar.", quien: "tienda", como: "Explicarle que se entrega sellado y resolver sus dudas.", noHacer: SIN_HABLAR },
    { nombre: "Tercer intento, se procede a devolución", significa: "Ya no hay más intentos.", quien: "transportadora", como: "No se responde: vuelve al remitente." },
    { nombre: "Entrega devolución", significa: "El paquete ya viene de regreso.", quien: "transportadora", como: "No se responde." },
    { nombre: "No recibe sábados", significa: "Aviso informativo.", quien: "transportadora", como: "No se responde." },
    { nombre: "Retrasos: falla mecánica, no dio tiempo o falta de capacidad", significa: "Problema de la transportadora.", quien: "transportadora", como: "No se responde: vuelven a salir." },
    { nombre: "Manifestaciones, derrumbe o bloqueo (orden público)", significa: "No pudieron pasar.", quien: "transportadora", como: "No se responde: vuelven a salir." },
  ],
};

const RED_CR: Diccionario = {
  id: "red-logistic", transportadora: "Red Logistic", pais: "Costa Rica", fuente: fuente("Costa Rica"),
  plazos: ["Cita: hasta 2 días hábiles después del primer intento; máximo 3 días.", "3 intentos de entrega."],
  estados: [
    ["Generada", "Guía creada."], ["Recepcionado en bodega", "Llegó a la bodega principal."], ["Impresión de manifiesto", "Están armando la ruta."], ["Zona asignada / Asignado a ruta", "Ya lo tiene un mensajero."],
    ["Disponible para reclamo en oficina", "El cliente lo puede recoger."], ["Novedad", "No lograron entregar: hay que responder."], ["Entregada", "Entregada al cliente."], ["Listado retorno / Devolver al remitente", "Ya volvió a la bodega de origen."],
  ],
  novedades: [
    { nombre: "Ausente", significa: "No había quien recibiera.", quien: "tienda", como: "Confirmar que estará, o pasarlo a oficina.", noHacer: SIN_HABLAR },
    { nombre: "Ausente segunda vez", significa: "Segundo intento fallido.", quien: "tienda", como: "Confirmar día y persona que recibe, o pasarlo a oficina.", noHacer: SIN_HABLAR },
    { nombre: "Horario especial para entrega", significa: "Pide recibir fuera del horario laboral. Si no se coordina, se devuelve.", quien: "tienda", como: "Acordar con el cliente una hora posible.", noHacer: SIN_HABLAR },
    { nombre: "Solicitar cita previa", significa: "Entrega programada.", quien: "tienda", como: "Confirmar la fecha, máximo 3 días.", noHacer: SIN_HABLAR },
    { nombre: "Se negó a recibir", significa: "Por error, inconformidad o pedido repetido.", quien: "tienda", como: "Hablar con el cliente: si lo recibe, escribirlo con la dirección; si no, devolver.", noHacer: SIN_HABLAR },
    { nombre: "Se mudó / se trasladó", significa: "Cambió de casa.", quien: "tienda", como: "Pedir la dirección nueva completa.", noHacer: "Responder solo “volver a ofrecer”." },
    { nombre: "Dirección incorrecta", significa: "No encuentran la dirección.", quien: "tienda", como: "Escribir la dirección corregida, de máximo 50 letras.", noHacer: MISMOS_DATOS },
    { nombre: "Faltan datos en la dirección", significa: "La dirección está incompleta.", quien: "tienda", como: "Completar la dirección, de máximo 50 letras.", noHacer: MISMOS_DATOS },
    { nombre: "No recogió en oficina (no reclamó)", significa: "Se quedó en la sucursal; será devuelto.", quien: "tienda", como: "Contactar al cliente; a veces se salva. Si lo quiere, crear una orden nueva." },
    { nombre: "Coordinar", significa: "Espera acuerdo con el cliente.", quien: "tienda", como: "Leer la aclaración de la transportadora y responder a eso.", noHacer: "Dar una respuesta general." },
    { nombre: "No visitado (tráfico, clima, retrasos)", significa: "No alcanzaron a ir.", quien: "transportadora", como: "No se responde.", noHacer: NO_RESPONDER },
    { nombre: "Mal zonificado", significa: "Lo están reubicando de ruta.", quien: "transportadora", como: "No se responde.", noHacer: NO_RESPONDER },
  ],
};

export const DICCIONARIOS_EC = [LAAR, SERVIENTREGA_EC, gintracom("Ecuador")];
export const DICCIONARIOS_RD = [gintracom("República Dominicana")];
export const DICCIONARIOS_GT = [CARGO_GT];
export const DICCIONARIOS_CR = [RED_CR];
