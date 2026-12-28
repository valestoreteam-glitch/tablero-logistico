// Diccionarios de estados y novedades por transportadora.
// Fuente: "Significado de Estatus y Novedades" de Servientrega, Envía, Coordinadora, Domina y 99 Minutos
// y "DICCIONARIO TRANSPORTADORAS COLOMBIA" (Drive, carpeta METRICAS LOGISTICA).

import { DICCIONARIOS_CL } from "@/lib/agentes/novedades-chile";

export type Quien = "tienda" | "transportadora" | "plataforma";

export type Novedad = {
  nombre: string;
  significa: string;
  quien: Quien;
  como: string;
  noHacer?: string;
};

export type Diccionario = {
  id: string;
  transportadora: string;
  pais: string;
  fuente: string;
  drive?: string;
  plazos: string[];
  estados: [string, string][];
  novedades: Novedad[];
};

export const DICCIONARIOS: Diccionario[] = [
  {
    id: "servientrega",
    transportadora: "Servientrega",
    pais: "Colombia",
    fuente: "Servientrega — Significado de Estatus y Novedades",
    drive: "https://drive.google.com/file/d/1p0fxk-5YF04WcNzKuJFyPYuj3hkulGPK/view",
    plazos: [
      "Entrega: 2 días a ciudades principales; resto del país 3 a 5 días; trayecto especial 15 días (más si hay novedad).",
      "Guía generada: máximo un día hábil en ese estado después de que la transportadora recibe el paquete; si sigue igual al día siguiente, reportar con la relación de despacho.",
      "Movimientos de salida y entrada de bodega: no más de un día hábil.",
      "Empresario satélite: 10 a 15 días hábiles; deja el paquete en su punto unos 5 días.",
      "Reclamo en oficina: 8 días hábiles para retirar; después se devuelve.",
      "Fecha tentativa tras cita previa: hasta 2 días hábiles después del primer intento; nunca más de 3 días.",
    ],
    estados: [
      ["Guía generada", "La guía existe pero el paquete aún no lo tiene la transportadora."],
      ["Recibido del cliente", "Se entregó el paquete a la transportadora; aún no llega a sus bodegas. Conservar la relación de despacho."],
      ["Ingreso al centro logístico", "Entró a las instalaciones de Servientrega de la ciudad de origen."],
      ["Salió a ciudad", "Va a otra instalación de Servientrega; no necesariamente la de destino."],
      ["En procesamiento", "Desde que está en Servientrega hasta antes de entregarse (incluye reparto e intentos)."],
      ["En zona de distribución", "Asignado a la zona de entrega; sale camión o moto a ofrecerlo."],
      ["Zona de distribución — empresario satélite", "Aliado en destino de difícil acceso; puede tardar 10 a 15 días hábiles."],
      ["Envío para entrega en oficina", "Disponible para reclamar en la oficina de la población destino (unos 8 días hábiles)."],
      ["Reservado bodega local", "Devuelto a bodega porque el auxiliar detectó que no se puede entregar."],
      ["Confirmación en bodega", "El área de confirmaciones registró la respuesta a una novedad."],
      ["Reportado entregado / entrega verificada", "Entregado; luego con prueba de entrega digitalizada."],
      ["Entrada a bodega local — compensaciones", "No se entregó ni se devolvió; o está en indemnización. Luego se declara en abandono."],
      ["Guía anulada / rechazado", "Anulada antes de entregar el paquete. Nunca entregar a la transportadora un paquete con guía anulada."],
      ["Siniestrado", "Hurto, espoliación o hurto de vehículo: se reporta para indemnizar. Si es incautado no se indemniza."],
    ],
    novedades: [
      { nombre: "Cerrado segunda vez / no hay quien reciba", significa: "Ubica la dirección pero no hay quien reciba. La primera vez Servientrega reintenta sola al día siguiente.", quien: "tienda", como: "Contactar al cliente: confirmar que estará o coordinar traslado a oficina para reclamo.", noHacer: "Responder sin contactar al cliente." },
      { nombre: "Datos adicionales a la dirección", significa: "Faltan datos para entregar (apartamento, torre, local, piso, barrio).", quien: "tienda", como: "Pedir al cliente la dirección completa según la ciudad, incluyendo barrio.", noHacer: "Responder sin los datos completos." },
      { nombre: "Dirección errada", significa: "La dirección no existe o está mal.", quien: "tienda", como: "Pedir la dirección completa con barrio; si estaba bien, dar puntos de referencia cercanos.", noHacer: "Responder con la misma dirección inicial." },
      { nombre: "Destinatario no cancela C.O.D.", significa: "Se negó a pagar, no tenía dinero, no contestó, no quiere el producto o no estaba.", quien: "tienda", como: "Contactar al cliente; se puede poner una fecha tentativa (no garantizada).", noHacer: "Responder sin contactar al cliente." },
      { nombre: "Mercancía no solicitada / pedido repetido", significa: "Dice que no pidió el producto o que ya le llegó.", quien: "tienda", como: "Confirmar si lo recibe y puede pagar; si no, devolver al remitente o entregar a otro cliente de la misma ciudad (nuevos datos).", noHacer: "Volver a ofrecer sin hablar con el cliente." },
      { nombre: "Destinatario exige inventario", significa: "Quiere revisar el contenido antes de aceptar.", quien: "tienda", como: "Explicar que se entrega sellado; que reciba sin revisar o se devuelve.", noHacer: "Pedir que se ofrezca sin que el cliente acepte recibir sin revisar." },
      { nombre: "Retención por orden del remitente", significa: "La tienda pidió retener el paquete.", quien: "tienda", como: "Corregir la información y decir si se entrega o se devuelve.", noHacer: "Responder sin consultar qué hacer con el pedido." },
      { nombre: "Fija fecha y hora mayor al día siguiente", significa: "El cliente pide otra fecha.", quien: "tienda", como: "Escribir la nueva fecha (máximo 2 días; el paquete solo espera ese tiempo).", noHacer: "Volver a ofrecer sin fecha o con más de 3 días." },
      { nombre: "Se negó a recibir", significa: "No desea el producto.", quien: "tienda", como: "Intentar cerrar la venta; si no, devolver al remitente.", noHacer: "Volver a ofrecer sin contactar al cliente." },
      { nombre: "Se trasladó", significa: "El destinatario ya no vive ahí.", quien: "tienda", como: "Obtener la nueva dirección completa; si no hay contacto, devolver.", noHacer: "Responder sin la dirección nueva." },
      { nombre: "Solicitar cita previa", significa: "No estaba; hay que programar la entrega.", quien: "tienda", como: "Confirmar que estará o trasladar a oficina; fecha hasta 3 días después.", noHacer: "Fechas mayores a 3 días." },
      { nombre: "No reclamó en oficina", significa: "Superó 8 días hábiles en oficina; se devuelve.", quien: "tienda", como: "Contactar al cliente; a veces se salva. Si lo quiere, generar una orden nueva." },
      { nombre: "No hay quien reciba (primera vez)", significa: "Servientrega reintenta al día siguiente.", quien: "transportadora", como: "No hacer nada: solución automática.", noHacer: "Responder esta novedad." },
      { nombre: "Para rezonificar — movilizada", significa: "La dirección no coincide con la ruta; cambian de vehículo (puede tardar un par de días).", quien: "transportadora", como: "No hacer nada.", noHacer: "Responder esta novedad." },
      { nombre: "Problemas de orden público", significa: "Vías cerradas, manifestaciones, derrumbes.", quien: "transportadora", como: "Novedad operativa: la transportadora reintenta." },
    ],
  },
  {
    id: "envia",
    transportadora: "Envía",
    pais: "Colombia",
    fuente: "Envía — Significado de Estatus y Novedades",
    drive: "https://drive.google.com/file/d/1Pk_6hM42Btco0Z3QQodGiMwPUfzOLkxd/view",
    plazos: [
      "Fecha acordada con el cliente: no mayor a 2 días desde que se resuelve la novedad; nunca más de 3 días.",
      "Reclamo en oficina: solo en oficinas principales de cada ciudad, con documento de identidad de quien reclama.",
      "Redireccionamiento solo dentro de la misma ciudad; entre ciudades no se ofrece.",
    ],
    estados: [
      ["Generada", "Guía creada; aún no se recoge el paquete."],
      ["Producida (sin movimientos)", "El pedido ingresó por primera vez a bodega de Envía."],
      ["Despachada", "La guía va a la ciudad destino."],
      ["En tránsito", "Va a destino pero hace una parada."],
      ["En bodega destino", "Llegó al centro logístico de destino."],
      ["En reparto", "En zona de distribución para entrega."],
      ["En espera de RX", "Espera ruta o aliado para población lejana."],
      ["En reexpedición", "Ya la tiene el tercero que entrega en población lejana."],
      ["En espera de ruta doméstica", "Espera el siguiente camión entre municipios."],
      ["Solucionada en malla", "Se resolvió la novedad; debe pasar a reparto."],
      ["Mercancía recogida", "Montada (escaneada) en el camión en origen."],
      ["Redireccionado", "Cambio de ciudad con costo: no se debe hacer."],
      ["Entregada / entregada digitalizada", "Entregada; luego con soporte digitalizado."],
      ["Entregada con observación", "Entregada con avería (mojada o similar) y se paga a la tienda."],
      ["Devolución", "No se entregó; se genera guía nueva para devolver."],
      ["En proceso de indemnización / indemnizada", "Reportada o pagada por pérdida."],
    ],
    novedades: [
      { nombre: "Mercancía debe ser entregada en otra dirección", significa: "El cliente pide otra dirección en la misma ciudad.", quien: "tienda", como: "Confirmar la nueva dirección completa con barrio, ciudad y referencia (ej.: ofrecer en Cra 53 #25-32 apto 203 torre K, conjunto Las Acacias, barrio El Portal).", noHacer: "Responder solo “volver a ofrecer” o “dirección correcta”." },
      { nombre: "Para entregar en bodega — receptoría", significa: "El cliente quiere reclamar en oficina principal.", quien: "tienda", como: "Confirmar con el cliente y anexar nombre y documento de quien reclama; especificar la oficina principal autorizada.", noHacer: "Responder solo “volver a ofrecer”." },
      { nombre: "No conocen destinatario en dirección destino", significa: "En la dirección no conocen al cliente.", quien: "tienda", como: "Validar ciudad y dirección con barrio; si recibe otra persona, escribir su nombre.", noHacer: "Volver a ofrecer sin hablar con el destinatario." },
      { nombre: "Dirección destinatario no existe", significa: "La dirección no marca en la ciudad.", quien: "tienda", como: "Validar ciudad y dirección; responder con datos actualizados y referencias.", noHacer: "Solo “volver a ofrecer” (queda como solución no efectiva)." },
      { nombre: "Destinatario se trasladó", significa: "En el lugar dicen que se mudó.", quien: "tienda", como: "Pedir los datos actualizados con barrio.", noHacer: "Solo “volver a ofrecer”." },
      { nombre: "Dirección corresponde a otra ciudad", significa: "La dirección es de otra ciudad.", quien: "tienda", como: "Si la ciudad es distinta a la de la orden: devolver al remitente. Si no, dar referencias.", noHacer: "Pedir redirección entre ciudades." },
      { nombre: "Mercancía retenida por la DIAN", significa: "La policía retuvo el pedido.", quien: "plataforma", como: "No se resuelve; se puede pedir el acta de incautación a la plataforma.", noHacer: "Responder la novedad." },
      { nombre: "Guía sin dirección destinatario", significa: "Falta la dirección.", quien: "tienda", como: "Confirmar dirección completa con barrio, ciudad y referencia (sobre todo Caribe y Cúcuta).", noHacer: "Dejarla sin datos completos." },
      { nombre: "Destinatario se rehúsa a recibir / pedido cancelado", significa: "No quiere el paquete.", quien: "tienda", como: "Validar si lo recibe; si sí, escribir “cliente desea recibir” con dirección completa; si no, devolver.", noHacer: "Volver a ofrecer sin verificar." },
      { nombre: "Ciudad destino sin cobertura nacional", significa: "Envía no cubre esa zona.", quien: "tienda", como: "Dar una dirección urbana cercana con cobertura y todos los datos.", noHacer: "Solucionar con “volver a ofrecer”." },
      { nombre: "Dirección destinatario incompleta", significa: "Faltan datos en la dirección.", quien: "tienda", como: "Validar con el cliente y responder con dirección completa, barrio y quién recibe.", noHacer: "Responder con los mismos datos." },
      { nombre: "Destinatario no tiene plata", significa: "No tiene dinero para pagar.", quien: "tienda", como: "Confirmar si lo recibe y fecha no mayor a 2 días; solo efectivo (ignorar links de pago).", noHacer: "Volver a ofrecer sin contactar." },
      { nombre: "No coincide la mercancía con lo descrito", significa: "El producto no coincide con la guía.", quien: "tienda", como: "Aclarar con el cliente para que reciba o se devuelva." },
      { nombre: "Destinatario exige inventario", significa: "Quiere revisar antes de aceptar.", quien: "tienda", como: "Que reciba sin revisar o se devuelve; se entrega sellado.", noHacer: "Pedir que se ofrezca sin el sí del cliente." },
      { nombre: "Fija fecha mayor al día siguiente", significa: "Pide otro día.", quien: "tienda", como: "Escribir la nueva fecha (máximo 2 días).", noHacer: "Fecha superior a 3 días." },
      { nombre: "Siniestro, faltante o avería", significa: "Hurto en ruta, faltan unidades o llegó averiado.", quien: "plataforma", como: "Responder con las características del empaque para que Envía lo busque; avería: trámite con la plataforma." },
      { nombre: "Destinatario no se encuentra / cerrado / no recibe sábado / no tenía plata, regresar mañana", significa: "Novedades informativas.", quien: "transportadora", como: "No se resuelven: Envía ofrece de nuevo.", noHacer: "Responderlas." },
      { nombre: "Retrasos, vías, accidentes, mal enrutada, no salió a reparto, reexpedición, cartaporte", significa: "Novedades operativas de Envía.", quien: "transportadora", como: "No se resuelven: Envía las gestiona.", noHacer: "Responderlas." },
    ],
  },
  {
    id: "coordinadora",
    transportadora: "Coordinadora",
    pais: "Colombia",
    fuente: "Coordinadora — Significado de Estatus y Novedades",
    drive: "https://drive.google.com/file/d/1cdjsv7CqNRuDjINLpGMJPG9-sBOp7pp_/view",
    plazos: [
      "Después de 2 intentos sin éxito el paquete pasa a un Punto Droop para reclamo.",
      "Cita de entrega: máximo 5 días para volver a ofrecer.",
      "Solo 31 de 221 puntos de Coordinadora reciben guías con recaudo; los Puntos Droop entregan solo guías sin recaudo salvo confirmación.",
      "No cubre fincas ni veredas: se ofrece dirección urbana u oficina.",
    ],
    estados: [
      ["Guía generada", "Creada en el sistema; aún no la recoge el camión."],
      ["En terminal origen", "Recogido y en bodega principal de la ciudad de origen."],
      ["En transporte", "Viaja a destino."],
      ["En terminal destino", "Llegó a la bodega principal de destino (o volvió tras intento fallido)."],
      ["En reparto", "Ruta urbana ese día; en población lejana ya lo tiene el aliado."],
      ["En Punto Droop", "En oficina para reclamo (o tras 2 intentos fallidos)."],
      ["Devolución / cerrado por incidencia", "Devuelto, por devolverse o indemnizado."],
      ["Entregada", "Entregada al cliente."],
    ],
    novedades: [
      { nombre: "Sector de la población que no se cubre", significa: "Corregimiento, finca, vereda o zona roja.", quien: "tienda", como: "Enviar a la oficina principal más cercana o dar dirección urbana.", noHacer: "Volver a ofrecer sin nueva dirección." },
      { nombre: "Para reclamar en Punto Droop", significa: "El paquete está en un punto para reclamar.", quien: "tienda", como: "Avisar al cliente que vaya al punto.", noHacer: "Pedir volver a ofrecer." },
      { nombre: "Dirección incompleta", significa: "Faltan datos para ubicar la entrega.", quien: "tienda", como: "Confirmar dirección completa con barrio, ciudad y referencia (sobre todo región Caribe).", noHacer: "Ofrecer en la misma dirección." },
      { nombre: "Cliente no se encuentra", significa: "Cerrado o nadie sale; sin portería.", quien: "tienda", como: "Confirmar día y jornada (mañana o tarde), máximo 5 días.", noHacer: "Ofrecer sin validar con el cliente." },
      { nombre: "No se localiza la dirección", significa: "La dirección no se puede ubicar.", quien: "tienda", como: "Confirmar la dirección y dar más información.", noHacer: "Volver a ofrecer en la misma dirección." },
      { nombre: "En dirección no conocen al destinatario", significa: "No conocen a quien figura en la guía.", quien: "tienda", como: "Confirmar dirección y nombre de quien recibe (puede ser otra persona).", noHacer: "Ofrecer sin validar datos." },
      { nombre: "Destinatario solicita otra dirección", significa: "Pide entregar en otra dirección.", quien: "tienda", como: "Confirmar la nueva dirección completa.", noHacer: "Solucionar con la misma dirección." },
      { nombre: "Solicita inventario", significa: "Las unidades van selladas.", quien: "tienda", como: "Validar que acepta recibir sin inventario.", noHacer: "Volver a ofrecer sin validar." },
      { nombre: "Cita programada para entrega", significa: "Se programa día y jornada.", quien: "tienda", como: "Confirmar día y jornada, máximo 5 días.", noHacer: "Ofrecer sin validar la cita." },
      { nombre: "Pedido cancelado / no quiere el pedido", significa: "El cliente dice que no lo quiere.", quien: "tienda", como: "Llamar y validar si se vuelve a ofrecer o se devuelve.", noHacer: "Volver a ofrecer sin validar." },
      { nombre: "Soporte del envío (factura) / reclamar en oficina / desconoce el pedido", significa: "Pide factura, quiere reclamar en oficina o no reconoce el pedido.", quien: "tienda", como: "Indicar la oficina y dirección; explicar que no se entrega factura; confirmar si pidió el pedido.", noHacer: "Volver a ofrecer sin validar." },
      { nombre: "No cancela el recaudo (RCE)", significa: "No tiene dinero para pagar.", quien: "tienda", como: "Confirmar el monto y que tenga el efectivo; acordar día.", noHacer: "Ofrecer sin confirmar que ya tiene el dinero." },
      { nombre: "Devolución en proceso", significa: "El paquete se devolverá.", quien: "transportadora", como: "No responder la novedad." },
    ],
  },
  {
    id: "domina",
    transportadora: "Domina",
    pais: "Colombia",
    fuente: "Domina — Significado de Estatus y Novedades",
    drive: "https://drive.google.com/file/d/1IlWW9ikOaxJ-rLmLxdbdk4mzXdn3hsX_/view",
    plazos: [
      "El paquete espera máximo 4 días en bodega para reclamo o nueva fecha.",
      "Cita previa solicitada hoy: 24 horas para entregar; no hay horarios específicos.",
    ],
    estados: [
      ["Cargado en base", "Guía generada."],
      ["Recepción bodega", "Recibido en bodega de origen."],
      ["Bodega destino", "Recibido en la ciudad destino."],
      ["Asignado a sucursal de destino", "En transporte al destino."],
      ["Asignado a zona", "Asignado a mensajero para distribución."],
      ["Asignado a courier", "En entrega con reexpedidor o aliado."],
      ["En proceso", "Varias visitas y se libera el envío."],
      ["Novedad en aeropuerto", "Retrasos de la transportadora."],
    ],
    novedades: [
      { nombre: "Cerrado o no hay quien reciba (primera o segunda visita)", significa: "No hay nadie o el lugar está desocupado.", quien: "tienda", como: "Validar que alguien permanezca en el predio y poner volver a ofrecer." },
      { nombre: "Dirección incorrecta / nomenclatura no coincide", significa: "La dirección no coincide.", quien: "tienda", como: "Confirmar dirección completa con barrio y referencia; si es la misma, aclarar que el cliente acepta recibir ahí con todos los detalles." },
      { nombre: "Se trasladó", significa: "El destinatario cambió de dirección.", quien: "tienda", como: "Validar si alguien reside ahí o poner la dirección nueva." },
      { nombre: "Zona de difícil acceso / zona roja", significa: "Reja, perros o grupos al margen de la ley.", quien: "tienda", como: "Pedir otra dirección en el mismo destino o dejar en bodega para que reclame." },
      { nombre: "Faltan datos en la dirección", significa: "Falta bloque, apartamento, torre, letra o barrio.", quien: "tienda", como: "Confirmar la dirección completa con el destinatario." },
      { nombre: "No lo conocen", significa: "No conocen al destinatario en la dirección.", quien: "tienda", como: "Validar si el destinatario reside en esa dirección." },
      { nombre: "Se negó a recibir", significa: "No tiene dinero, llegó tarde o no quiere.", quien: "tienda", como: "Validar si va a recibir y si tiene el dinero." },
      { nombre: "Pedido repetido", significa: "Ya recibió un paquete igual.", quien: "tienda", como: "Confirmar si recibió el primero y por qué hay dos." },
      { nombre: "Solicitar cita previa", significa: "Hay que acordar fecha.", quien: "tienda", como: "Concretar la fecha (24 horas si se pide hoy)." },
      { nombre: "Cliente no cancela el recaudo", significa: "No paga.", quien: "tienda", como: "Contactar para validar si recibe y paga." },
      { nombre: "No se cubre la zona", significa: "Domina no llega.", quien: "tienda", como: "Otra dirección en el mismo destino o reclamo en bodega principal dentro de 4 días." },
      { nombre: "Cliente en vacaciones", significa: "Está de viaje.", quien: "tienda", como: "Validar fecha de recibo dentro de los 4 días." },
      { nombre: "Envío trocado", significa: "El producto no corresponde a la guía.", quien: "plataforma", como: "Reportar por el chat de la plataforma." },
      { nombre: "Envío retenido por solicitud del cliente", significa: "La tienda o el cliente pidió retener.", quien: "tienda", como: "Misma dirección: volver a ofrecer; otra dirección del mismo destino: escribirla. Dentro del plazo de bodega." },
    ],
  },
  {
    id: "99minutos",
    transportadora: "99 Minutos",
    pais: "Colombia",
    fuente: "99 Minutos — Significado de Estatus y Novedades",
    drive: "https://drive.google.com/file/d/1b-G_jonCGd2xbMVGp69Vs83rW0T6fFRQ/view",
    plazos: [
      "Hasta 3 intentos de entrega; después se cancela y pasa a devolución.",
      "Centros de distribución: Bogotá, Medellín, Bucaramanga, Barranquilla y Cali.",
    ],
    estados: [
      ["1 Creado", "Guía generada; paquete no recolectado."],
      ["100 / 102 Creado", "Recolección asignada / segundo intento de recolección."],
      ["110 Recolección no exitosa", "La tienda no entregó el paquete."],
      ["2 Recolectado", "Recolección exitosa."],
      ["4 En la estación", "En centro de distribución (21 y 22: segundo y tercer intento)."],
      ["3 / 10 / 17 En camino", "Asignado a operario para entrega (primer, segundo o tercer intento)."],
      ["4.1 En camino a segunda estación", "Viaja a otro centro de distribución."],
      ["6 Entregado", "Entrega exitosa."],
      ["8 / 16 Sin éxito", "No entregado (con novedad)."],
      ["18 Cancelada con tercer intento", "No entregado en el tercer intento."],
      ["14 / 14.1 / 14.2 Devolución", "Inicia, en ruta y devolución terminada."],
    ],
    novedades: [
      { nombre: "Cliente ausente", significa: "No hay nadie en el domicilio.", quien: "transportadora", como: "Sale a distribución automáticamente al día siguiente." },
      { nombre: "Cliente no localizable", significa: "No conocen al titular y no contesta.", quien: "tienda", como: "Dar nuevos datos de entrega." },
      { nombre: "Domicilio incorrecto", significa: "Dirección incompleta, trocada o de otra ciudad.", quien: "tienda", como: "Confirmar dirección o cambio dentro de la misma ciudad." },
      { nombre: "Rechaza paquete", significa: "El cliente cancela la orden.", quien: "tienda", como: "Validar con el cliente la cancelación." },
      { nombre: "Robo o extravío", significa: "Pérdida en poder de la transportadora.", quien: "transportadora", como: "Se notifica a la tienda la pérdida e indemnización." },
      { nombre: "Visita fuera de horario / mensajero no llega por tráfico", significa: "Establecimiento cerrado o problemas en vía.", quien: "transportadora", como: "Sale de nuevo al día siguiente (el tráfico no cuenta como intento)." },
      { nombre: "Daño del paquete", significa: "Avería por el operario.", quien: "transportadora", como: "Se notifica a la tienda la avería." },
      { nombre: "Cliente recoge en sucursal", significa: "Pide recoger en centro de distribución.", quien: "tienda", como: "Confirmar con el titular la entrega en el centro de 99 Minutos." },
      { nombre: "Cliente no cuenta con efectivo", significa: "No tiene el dinero.", quien: "tienda", como: "Programar con el titular la fecha de entrega sin afectar el ciclo." },
    ],
  },
];

// Novedades comunes para los países sin diccionario propio de su transportadora.
// Regla del dueño (3 dic): "todas las reglas tal como Colombia, solo cambia el nombre de cada transportadora o paquetera".
export const NOVEDADES_COMUNES: Novedad[] = [
  { nombre: "Dirección incompleta o faltan datos", significa: "Falta barrio, colonia, número, referencia o punto fijo.", quien: "tienda", como: "Pedir solo lo que falta y responder con la dirección completa y referencia.", noHacer: "Responder con los mismos datos." },
  { nombre: "Dirección errada o no existe", significa: "La dirección no se ubica o es de otro municipio.", quien: "tienda", como: "Validar municipio y dirección; si es de otro municipio, devolver o crear guía nueva.", noHacer: "Solo “volver a ofrecer”." },
  { nombre: "Cliente ausente / no hay quien reciba", significa: "Nadie en el domicilio.", quien: "tienda", como: "Confirmar día y jornada en que estará o enviar a agencia o punto de encuentro." },
  { nombre: "Cliente no contesta", significa: "El mensajero no logra contacto.", quien: "tienda", como: "Contactar por WhatsApp mañana y tarde; confirmar teléfono activo." },
  { nombre: "Rechaza / no quiere el pedido", significa: "El cliente no recibe.", quien: "tienda", como: "Negociar (escucha, valida, reafirma, recuerda el valor). Si no acepta, devolver.", noHacer: "Volver a ofrecer sin su sí." },
  { nombre: "No tiene el dinero", significa: "No puede pagar el contra entrega.", quien: "tienda", como: "Acordar una fecha cercana con el monto exacto en efectivo." },
  { nombre: "Zona roja o sin cobertura", significa: "La paquetera no entra al sector.", quien: "tienda", como: "Ofrecer punto de encuentro, otra dirección o retiro en agencia." },
  { nombre: "Retiro en agencia vencido", significa: "Pasó el plazo de retiro (Forza: 5 días).", quien: "tienda", como: "Avisar al cliente antes del vencimiento; si vence, se devuelve." },
  { nombre: "Retrasos, clima, vías", significa: "Novedad operativa.", quien: "transportadora", como: "No se responde: la paquetera reintenta." },
];

export const DICC_POR_ID = Object.fromEntries([...DICCIONARIOS, ...DICCIONARIOS_CL].map((d) => [d.id, d]));
