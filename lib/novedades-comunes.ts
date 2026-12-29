// Reglas que sirven con cualquier transportadora, mientras no haya un diccionario propio.
import type { Novedad } from "@/lib/novedad-tipos";

export const NOVEDADES_COMUNES: Novedad[] = [
  { nombre: "Dirección incompleta o faltan datos", significa: "Falta barrio, colonia, número, referencia o punto fijo.", quien: "tienda", como: "Pedir solo lo que falta y responder con la dirección completa y referencia.", noHacer: "Responder con los mismos datos." },
  { nombre: "Dirección errada o no existe", significa: "La dirección no se ubica o es de otro municipio.", quien: "tienda", como: "Validar municipio y dirección; si es de otro municipio, devolver o crear guía nueva.", noHacer: "Solo “volver a ofrecer”." },
  { nombre: "Cliente ausente / no hay quien reciba", significa: "Nadie en el domicilio.", quien: "tienda", como: "Confirmar día y jornada en que estará o enviar a agencia o punto de encuentro." },
  { nombre: "Cliente no contesta", significa: "El mensajero no logra contacto.", quien: "tienda", como: "Contactar por WhatsApp mañana y tarde; confirmar teléfono activo." },
  { nombre: "Rechaza / no quiere el pedido", significa: "El cliente no recibe.", quien: "tienda", como: "Negociar (escucha, valida, reafirma, recuerda el valor). Si no acepta, devolver.", noHacer: "Volver a ofrecer sin su sí." },
  { nombre: "No tiene el dinero", significa: "No puede pagar el contra entrega.", quien: "tienda", como: "Acordar una fecha cercana con el monto exacto en efectivo." },
  { nombre: "Zona roja o sin cobertura", significa: "La paquetera no entra al sector.", quien: "tienda", como: "Ofrecer punto de encuentro, otra dirección o retiro en agencia." },
  { nombre: "Para reclamar en agencia", significa: "El paquete espera al cliente en una agencia o punto.", quien: "tienda", como: "Avisar al cliente la dirección de la agencia, el valor que debe llevar y hasta qué día lo guardan (Forza: 5 días)." },
  { nombre: "Retiro en agencia vencido", significa: "Pasó el plazo de retiro (Forza: 5 días).", quien: "tienda", como: "Avisar al cliente antes del vencimiento; si vence, se devuelve." },
  { nombre: "Retrasos, clima, vías", significa: "Novedad operativa.", quien: "transportadora", como: "No se responde: la paquetera reintenta." },
];
