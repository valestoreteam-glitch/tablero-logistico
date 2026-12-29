// Lee lo que escribió la transportadora en una novedad de Chile y lo busca en el diccionario de Dropi. Corre en el navegador: el texto no se envía ni se guarda.
import { DICCIONARIOS_CL } from "@/lib/agentes/novedades-chile";
import type { Novedad } from "@/lib/agentes/novedades";
import { sinTilde } from "@/lib/formato";

export type Hallazgo = {
  /** Qué quiso decir la transportadora, en palabras simples. */
  dice: string;
  /** Novedad del diccionario de esa transportadora; null si no la tiene. */
  novedad: Novedad | null;
  /** Borrador para responder en Dropi; se completa después de hablar con el cliente. */
  borrador: string;
};
export type LecturaNovedad = {
  transportadora: string | null;
  hallazgos: Hallazgo[];
  estado: [string, string] | null;
  /** Motivo del CAS que corresponde, si el problema es de la transportadora. */
  cas: string | null;
};

const limpio = (s: string) => sinTilde(s).replace(/[^a-z0-9]+/g, " ").trim();
type Id = "bluexpress" | "starken" | "rm";

const RECIBE = "Hablamos con el cliente. Vive en [dirección completa] y recibe [nombre], teléfono +56 9 [número]. Tiene listo el pago de $[valor]. Por favor hacer un nuevo intento de entrega.";
const DIRECCION = "Dirección corregida con el cliente: [calle y número], [depto, torre o block], [villa o población], comuna [comuna], región [región]. Referencia: [calles cercanas]. Teléfono: +56 9 [número]. Por favor hacer un nuevo intento de entrega.";
const PAGO = "Hablamos con el cliente. Sí quiere el pedido y tiene listo el pago de $[valor] en [medio de pago]. Recibe [nombre] en [dirección]. Por favor hacer un nuevo intento de entrega.";
const RECHAZO = "Hablamos con el cliente por el rechazo. [Sí quiere el pedido: recibe (nombre) con el pago listo, por favor hacer un nuevo intento] o [No lo va a recibir: solicitamos la devolución].";
const DEVOLVER = "Confirmamos el caso con el cliente. Solicitamos la devolución del pedido por [motivo].";
const PUNTO = "Hablamos con el cliente. Para poder entregar, recibe [nombre] en [conserjería, trabajo o casa de un familiar], dirección [dirección completa], comuna [comuna]. Teléfono: +56 9 [número].";

// En orden: lo más específico primero. Cada idea apunta a la novedad que usa cada transportadora.
const IDEAS: { re: RegExp; dice: string; borrador: string; en: Partial<Record<Id, string[]>> }[] = [
  { re: /mal ruteo courier|ruteo courier|enviad[oa] a otra (comuna|region|ciudad) por error/, dice: "La transportadora mandó el pedido a otra comuna por error de ella.", borrador: "", en: { bluexpress: ["Mal ruteo courier"] } },
  { re: /comuna (esta |es )?(errada|incorrecta|equivocada|erronea|no corresponde|mal)|mal ruteo cliente|no corresponde a (la|esta) (comuna|region)|pertenece a otra comuna/, dice: "La comuna del pedido está mal o no corresponde a la región.", borrador: DIRECCION, en: { bluexpress: ["Comuna errada"], starken: ["Dirección incorrecta"], rm: ["Dirección incorrecta"] } },
  { re: /\b(danad[oa]s?|danos?|rot[oa]s?|golpead[oa]|quebrad[oa]|aplastad[oa]|averiad[oa]|filtrad[oa]|derramad[oa])\b/, dice: "El paquete o el producto llegó dañado.", borrador: DEVOLVER, en: { bluexpress: ["Carga dañada"], starken: ["Rechazado por daños"] } },
  { re: /rehusa|(quiere|queria|quiso|pide|pidio|solicita|intento|intenta|exige) (abrir|revisar|probar|ver)|abrir (el |la )?(paquete|pedido|producto|caja|encomienda)/, dice: "El cliente quiso abrir o revisar el paquete antes de pagar, y eso no está permitido.", borrador: RECHAZO, en: { bluexpress: ["Rehúsa producto"], starken: ["Rechazado por cliente"], rm: ["El cliente se niega a recibir"] } },
  { re: /no (pidio|compro|solicito|solicitad[oa]|ha comprado|hizo (la compra|el pedido))|no reconoce/, dice: "La persona dice que no compró nada.", borrador: RECHAZO, en: { rm: ["Mercancía no solicitada"], starken: ["Rechazado por cliente"], bluexpress: ["Destinatario rechaza entrega"] } },
  { re: /(producto|pedido) (diferente|distinto|equivocado|no corresponde)|no es lo que (pidio|compro)|publicidad enganosa/, dice: "El cliente dice que el producto no es lo que compró.", borrador: RECHAZO, en: { bluexpress: ["Producto no corresponde"], rm: ["Publicidad engañosa / producto diferente"], starken: ["Rechazado por cliente"] } },
  { re: /incomplet[oa]s?.*(pedido|producto)|(pedido|producto|bulto) (esta |venia |llego )?incomplet/, dice: "El cliente dice que el pedido no venía completo.", borrador: DEVOLVER, en: { rm: ["Devolución por pedido incompleto"], starken: ["Rechazado por cliente"], bluexpress: ["Destinatario rechaza entrega"] } },
  { re: /repetid[oa]|duplicad[oa]|ya (lo )?recibio (el mismo|uno|otro)/, dice: "Al cliente ya le había llegado ese mismo pedido.", borrador: DEVOLVER, en: { rm: ["Pedido repetido"] } },
  { re: /desconfi|estafa|fraude/, dice: "El cliente no recibió porque desconfía del pedido.", borrador: RECHAZO, en: { rm: ["Desconfianza del pedido"], starken: ["Rechazado por cliente"], bluexpress: ["Destinatario rechaza entrega"] } },
  { re: /cancelad[oa]|cancelo|anulo la compra/, dice: "Le dijeron a la transportadora que el pedido está cancelado.", borrador: RECHAZO, en: { rm: ["Pedido cancelado"], starken: ["Rechazado por cliente"], bluexpress: ["Destinatario rechaza entrega"] } },
  { re: /(sin|falta|faltaba) (el )?(dinero|plata|efectivo)|no (tiene|tenia|cuenta|contaba|dispone|disponia)( con)?( el| la)?( total del)? (dinero|plata|efectivo|monto|pago)|problema de cobro|no (puede|pudo|podia) pagar|no paga\b/, dice: "El cliente no tenía el dinero para pagar cuando llegaron.", borrador: PAGO, en: { bluexpress: ["Problema de cobro"], starken: ["Sin dinero", "COD sin dinero"], rm: ["No tiene el dinero"] } },
  { re: /ya no vive|no vive (ahi|aqui|en)|se (cambio|mudo|traslado)|cambio de (domicilio|casa)|traslado de domicilio/, dice: "El cliente ya no vive en esa dirección.", borrador: DIRECCION, en: { bluexpress: ["Cambio de domicilio"], starken: ["No se ubica destinatario"], rm: ["Destinatario se trasladó"] } },
  { re: /no (lo |la |le )?conocen|desconocid[oa]|no es conocid/, dice: "En esa dirección no conocen al cliente.", borrador: DIRECCION, en: { rm: ["No conocen al destinatario"], starken: ["No se ubica destinatario", "Dirección incorrecta"], bluexpress: ["Dirección inubicable o incorrecta"] } },
  { re: /falta(n)? (el |la |los |mas )?(datos?|numer|n |depto|dpto|departamento|torre|block|referencia|informacion|telefono|nombre)|sin (numero|numeracion|depto|dpto|departamento|referencia|telefono)|no (indica|especifica|trae|tiene|figura) (el |la )?(numer|depto|dpto|departamento|torre|block|telefono|referencia)|(telefono|numero de contacto|celular) (errado|incorrecto|malo|no existe|equivocado)/, dice: "Falta un dato para poder entregar, como número, departamento, torre o teléfono.", borrador: DIRECCION, en: { bluexpress: ["Faltan datos para la entrega"], starken: ["Dirección incorrecta"], rm: ["Faltan datos para la entrega"] } },
  { re: /direccion( esta| es| se encuentra)? (mal|incorrecta|errada|erronea|equivocada|inubicable|incompleta|inexistente|no )|inubicable|no existe (la |el |esa |ese )?(direccion|numer|calle)|(numero|numeracion|calle) no (existe|corresponde|se encuentra)|no se (ubica|encuentra|encontro|pudo ubicar) (la |el )?(direccion|domicilio|casa|numer|calle)/, dice: "No encuentran la dirección: está mal escrita, incompleta o no existe.", borrador: DIRECCION, en: { bluexpress: ["Dirección inubicable o incorrecta"], starken: ["Dirección incorrecta"], rm: ["Dirección incorrecta"] } },
  { re: /fuera de (cobertura|radio|ruta)|sin cobertura|no hay cobertura/, dice: "La dirección queda fuera de la zona de reparto.", borrador: PUNTO, en: { rm: ["Fuera de cobertura"], starken: ["Dirección incorrecta"] } },
  { re: /robo|robad[oa]|hurt|asalt|extravi|perdid[oa]|siniestr/, dice: "El paquete se perdió o fue robado estando con la transportadora.", borrador: "", en: { rm: ["Siniestro"] } },
  { re: /zona (de )?(alto riesgo|roja|peligrosa|riesgosa)|peligros[oa]|inseguridad|riesgo/, dice: "No entraron porque consideran peligrosa la zona.", borrador: PUNTO, en: { rm: ["Zona de alto riesgo"], bluexpress: ["Sin acceso"] } },
  { re: /marcha|manifestacion|protesta|disturbio|lluvia|temporal|nieve|derrumbe|clima|orden publico/, dice: "No pudieron pasar por el clima o por una manifestación.", borrador: PUNTO, en: { rm: ["Orden público o clima"], bluexpress: ["Sin acceso"] } },
  { re: /sin acceso|dificil acceso|feria|(calle|camino|pasaje|via|porton) (esta |estaba )?(cerrad|cortad|bloquead|angost)|bloqueo|no (se )?(puede|pudo|permite|permiten|dejan)( el)? (ingres|entrar|acce)|condominio cerrado/, dice: "No pudieron entrar a la calle o al edificio.", borrador: PUNTO, en: { bluexpress: ["Sin acceso"], rm: ["Difícil acceso"] } },
  { re: /movil no entrega|accidente|panne|pana|falla mecanica|(vehiculo|camion|movil) (con|sufrio|tuvo|en) /, dice: "El vehículo de la transportadora tuvo un problema.", borrador: "", en: { starken: ["Móvil no entrega"] } },
  { re: /capacidad|(muy|demasiado) (grande|pesado)|exceso de (peso|carga)|sobredimension/, dice: "El pedido no salió a ruta por tamaño o peso.", borrador: "", en: { rm: ["Déficit de capacidad"] } },
  { re: /entrega futura|otro dia|otra fecha|reagend|reprogram|cita previa|posterga|(solicita|pide|pidio|quiere|entregar|(?<!no (?:lo |la )?)recib\w+) .*(manana|lunes|martes|miercoles|jueves|viernes|sabado|semana)/, dice: "El cliente pidió que se lo entreguen otro día.", borrador: "Hablamos con el cliente. Puede recibir desde el [fecha, dentro del plazo]. Recibe [nombre] en [dirección], con el pago de $[valor] listo. Por favor hacer un nuevo intento de entrega.", en: { starken: ["Entrega futura"], rm: ["Reprogramar entrega / cita previa"] } },
  { re: /no (contesta|responde|atiende)|sin (contacto|respuesta)|no (se )?(logra|logro|pudo|hay|hubo)( el)? (contact|comunic)|(telefono|celular) (apagado|no )|buzon/, dice: "Llamaron al cliente y no contestó.", borrador: RECIBE, en: { rm: ["No contesta cliente"], starken: ["No se ubica destinatario"] } },
  { re: /(local|oficina|negocio|tienda|empresa|comercio)( se encuentra| esta| estaba)? cerrad[oa]/, dice: "Llegaron a un local u oficina y estaba cerrado.", borrador: RECIBE, en: { bluexpress: ["Oficina o local cerrado"], starken: ["Sin moradores"], rm: ["No hay quien reciba"] } },
  { re: /rechaz|no (lo |la )?(quiere|quiso|desea|acepta|acepto|recibe|recibio|recibira)\b|(se )?(niega|nego)\b|desist|se arrepint/, dice: "El cliente no quiso recibir el pedido.", borrador: RECHAZO, en: { bluexpress: ["Destinatario rechaza entrega"], starken: ["Rechazado por cliente"], rm: ["El cliente se niega a recibir"] } },
  { re: /\bnadie\b|sin moradores|ausente|no (se )?(encuentra|encontraba|encontro|estaba|esta|ubica|ubico)( en| al| el| la)?( el| la)?( casa| domicilio| cliente| destinatari[oa]| titular)?( |$)|no hay (quien|persona|moradores)|no (abre|abren|sale|salen|salio)|cliente no esta/, dice: "Llegaron a la dirección y no había quien recibiera.", borrador: RECIBE, en: { bluexpress: ["Nadie en casa"], starken: ["Sin moradores", "No se ubica destinatario"], rm: ["No hay quien reciba"] } },
];

export function detectarTransportadora(texto: string): string | null {
  const t = limpio(texto);
  const v = ([[/\bblue ?(ex|express|expres)?\b|bluex/, "Blue Express"], [/starken|turbus/, "Starken"], [/\bveloces\b/, "Veloces"], [/\bwii?log\b/, "Wiilog"]] as [RegExp, string][]).filter(([re]) => re.test(t));
  return v.length === 1 ? v[0][1] : null;
}

export function leerNovedadCL(texto: string, transportadora: string | null): LecturaNovedad {
  const t = limpio(texto);
  const cas = /sin movimiento|no (se mueve|avanza|registra movimiento|presenta movimiento)|(detenid|parad|estancad|quiet)[oa]/.test(t) ? "Orden sin movimiento"
    : /(cliente|destinatari[oa]) (ya )?(lo )?(recibio|tiene) (el |su )?(pedido|producto|paquete)|ya (fue|esta|se) (entregad[oa]|entrego)|entregad[oa] (pero|y) (sigue|aparece|figura)/.test(t) ? "Solicitar corrección de estado" : null;
  const d = DICCIONARIOS_CL.find((x) => x.transportadora === transportadora);
  if (!d) return { transportadora: null, hallazgos: [], estado: null, cas };
  const id: Id = d.id === "bluexpress" || d.id === "starken" ? d.id : "rm";
  const sinNombre = t.replace(/\b(blue ?express|bluex|starken|veloces|wii?log|novedad|estado|motivo|observacion|comentario)\b/g, " ").replace(/\s+/g, " ").trim();

  // 1. El nombre exacto de la novedad manda; gana el más largo ("COD sin dinero" sobre "Sin dinero").
  const exactas = d.novedades.filter((n) => n.nombre.split(" / ").some((x) => ` ${t} `.includes(` ${limpio(x)} `)))
    .sort((a, b) => b.nombre.length - a.nombre.length).filter((n, i, v) => !v.slice(0, i).some((o) => limpio(o.nombre).includes(limpio(n.nombre))));
  // 2. Después, la idea escrita con otras palabras.
  const ideas = IDEAS.filter((x) => x.re.test(t));
  const hallazgos: Hallazgo[] = exactas.map((n) => ({ dice: n.significa, novedad: n, borrador: IDEAS.find((x) => x.en[id]?.[0] === n.nombre)?.borrador ?? IDEAS.find((x) => x.en[id]?.includes(n.nombre))?.borrador ?? "" }));
  for (const x of ideas) {
    const nombres = x.en[id] ?? [];
    if (!nombres.length) hallazgos.push({ dice: x.dice, novedad: null, borrador: "" });
    for (const nombre of nombres) {
      const novedad = d.novedades.find((n) => n.nombre === nombre) ?? null;
      if (!hallazgos.some((h) => h.novedad?.nombre === nombre)) hallazgos.push({ dice: x.dice, novedad, borrador: x.borrador });
    }
  }
  // 3. Un estado de la guía no es una novedad: solo si el texto es prácticamente ese nombre.
  const estado = exactas.length ? null : d.estados.find(([n]) => n.split(" / ").some((x) => sinNombre === limpio(x) || (limpio(x).length > 8 && sinNombre.length < limpio(x).length + 12 && sinNombre.includes(limpio(x))))) ?? null;
  return { transportadora: d.transportadora, hallazgos: hallazgos.slice(0, 4), estado, cas };
}
