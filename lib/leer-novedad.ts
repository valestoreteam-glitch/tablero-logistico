// Lee lo que escribió la transportadora y lo busca en su diccionario. Sirve para cualquier país. Corre en el navegador: el texto no se envía ni se guarda.
import { limpio } from "@/lib/leer-direccion";
import type { Diccionario, Novedad } from "@/lib/novedad-tipos";

export type HallazgoPais = {
  dice: string;
  novedad: Novedad | null;
  borrador: string;
  /** La novedad sale de la regla común porque el diccionario de esa transportadora no la trae. */
  comun: boolean;
};
export type LecturaPais = { hallazgos: HallazgoPais[]; estado: [string, string] | null; sinMovimiento: boolean };

const RECIBE = "Hablamos con el cliente. Recibe [nombre] en [dirección completa, con barrio y ciudad], teléfono [número], el [fecha]. Tiene listo el pago de [valor]. Por favor volver a ofrecer.";
const DIRECCION = "Dirección corregida con el cliente: [dirección completa], barrio [barrio], [ciudad]. Referencia: [punto cercano]. Recibe [nombre], teléfono [número]. Por favor volver a ofrecer.";
const PAGO = "Hablamos con el cliente. Sí quiere el pedido y el [fecha] tiene listo el pago de [valor]. Recibe [nombre] en [dirección]. Por favor volver a ofrecer.";
const RECHAZO = "Hablamos con el cliente. [Sí quiere el pedido: recibe (nombre) en (dirección) con el pago listo, por favor volver a ofrecer] o [No lo va a recibir: por favor devolver al remitente].";
const OTRA = "Hablamos con el cliente. Para poder entregar, recibe en [otra dirección de la misma ciudad] o reclama en la oficina [nombre de la oficina]. Teléfono: [número].";
const OFICINA = "Hablamos con el cliente. Reclama en la oficina [nombre y dirección]. Reclama: [nombre], documento [número].";

// Lo más específico primero. `dic` ubica la novedad por su nombre dentro del diccionario de la transportadora.
const IDEAS: { re: RegExp; dic: RegExp | RegExp[]; dice: string; borrador: string }[] = [
  { re: /\bdian\b|polic(ia|ial)|incaut/, dic: /dian/, dice: "Las autoridades retuvieron el paquete.", borrador: "" },
  { re: /rezonific|movilizad/, dic: /rezonific/, dice: "El paquete iba en la ruta equivocada y lo están cambiando de vehículo.", borrador: "" },
  { re: /trocad|(producto|mercancia|pedido) (diferente|distint|equivocad)|no (coincide|corresponde) (la|el) (mercancia|producto|contenido)/, dic: /trocado|no coincide la mercancia/, dice: "Lo que llegó no es lo que dice la guía.", borrador: "" },
  { re: /robo|robad|hurt|extravi|perdid[oa]|siniestr/, dic: /siniestro|robo/, dice: "El paquete se perdió o fue robado estando con la transportadora.", borrador: "" },
  { re: /averi|\bdan(o|os|ado|ada|ados)\b|\brot[oa]s?\b|golpead|mojad|derramad/, dic: /averia|dano/, dice: "El paquete llegó dañado.", borrador: "" },
  { re: /inventario|(quiere|queria|pide|pidio|solicita|exige) (abrir|revisar|ver|probar|destapar)|abrir (el |la )?(paquete|pedido|caja)/, dic: /inventario/, dice: "El cliente quiere abrir y revisar antes de pagar.", borrador: RECHAZO },
  { re: /repetid|duplicad|ya (lo )?recibio (el mismo|uno|otro)/, dic: /repetido/, dice: "Al cliente ya le había llegado ese mismo pedido.", borrador: RECHAZO },
  { re: /no (solicit|pidio|compro|reconoce)|desconoce (el |la )?(pedido|envio|compra|mercancia)/, dic: /no solicitada|desconoce el pedido|cancelado|rechaza/, dice: "La persona dice que no pidió nada.", borrador: RECHAZO },
  { re: /(sin|falta|no (tiene|tenia|cuenta|contaba|dispone)( con)?( el| la)?) ?(dinero|plata|efectivo|recursos)|no (cancela|paga|pago|puede pagar|tiene para pagar)|\brce\b|\bcod\b|recaudo/, dic: /plata|no cancela|dinero|efectivo/, dice: "El cliente no tenía con qué pagar cuando llegaron.", borrador: PAGO },
  { re: /(corresponde|pertenece|es de) (a )?otr[oa] (ciudad|municipio|poblacion)/, dic: /otra ciudad|errada|incorrect|no existe|no se localiza/, dice: "La dirección es de otra ciudad.", borrador: DIRECCION },
  { re: /(entregar|entregada|entrega|llevar|solicita|pide|cambio de|cambiar|nueva|otra) .{0,20}(otra|nueva|cambio de|la) direccion|cambio de direccion/, dic: /otra direccion|nueva direccion|cambio de direccion/, dice: "El cliente pide que lo lleven a otra dirección.", borrador: DIRECCION },
  { re: /trasladad|se (traslado|mudo|cambio)|ya no (vive|reside)|no (vive|reside) (ahi|alli|aqui|en)/, dic: [/traslad/, /no (lo )?conocen|localizable/, /errada/], dice: "El cliente ya no vive en esa dirección.", borrador: DIRECCION },
  { re: /no (lo |la |le |se )?conoce|desconocid[oa]|desconocen/, dic: /no (lo )?conocen|localizable|errada/, dice: "En esa dirección no conocen al cliente.", borrador: DIRECCION },
  { re: /falta(n)? |incomplet|datos adicionales|sin (numero|apartamento|torre|barrio|direccion|nomenclatura)|no (indica|especifica|trae|registra) /, dic: /incompleta|faltan datos|datos adicionales|sin direccion|domicilio incorrecto/, dice: "Falta un dato para poder llegar.", borrador: DIRECCION },
  { re: /(direccion|nomenclatura|domicilio)( [a-z]+){0,3} (mal|incorrect|errad|erron|equivocad|no )|no (existe|coincide|se (ubica|encuentra|localiza)|localizan)( la| el)? (direccion|nomenclatura|domicilio)|direccion (errada|incorrecta|no existe)|domicilio incorrecto|no se (localiza|ubica)/, dic: /errada|incorrect|no existe|no se localiza/, dice: "No encuentran la dirección.", borrador: DIRECCION },
  { re: /no (se )?(cubre|cubren|tiene cobertura|hay cobertura|llega|llegan)|sin cobertura|fuera de (cobertura|ruta|zona)|vereda|corregimiento|finca/, dic: /cobertura|no se cubre/, dice: "La transportadora no llega a ese sector.", borrador: OTRA },
  { re: /zona (roja|de riesgo|peligrosa|de dificil)|dificil acceso|peligros|riesgo|inseguridad|no (permiten|dejan|pueden) (el )?(ingres|entrar|acce)/, dic: /zona roja|zona peligrosa|dificil acceso|no se cubre/, dice: "No entraron al sector por seguridad o por difícil acceso.", borrador: OTRA },
  { re: /orden publico|paro|manifestacion|derrumbe|via(s)? cerrad|lluvia|clima|invierno|trafico|accidente|retras|demora|mal enrutad|no salio a reparto|reexpedicion|cartaporte|varado|aeropuerto/, dic: /orden publico|retrasos|trafico/, dice: "Es un problema de la transportadora o de la vía.", borrador: "" },
  { re: /no reclam|vencid[oa]|vencio/, dic: /no reclam|no recogio|no retira|vencido/, dice: "El cliente no recogió el paquete en la oficina a tiempo.", borrador: "" },
  { re: /reclam|recog(e|er|era)|oficina|sucursal|droop|receptoria|(en|a) bodega|agencia|centro de distribucion/, dic: [/para reclamar|receptoria|recoge en sucursal/, /reclamar en oficina/], dice: "El paquete se entrega en una oficina o punto.", borrador: OFICINA },
  { re: /vacaciones|de viaje|fuera de la ciudad/, dic: [/vacaciones/, /\bcita\b|fija fecha/], dice: "El cliente está de viaje.", borrador: RECIBE },
  { re: /\bcita\b|fija fecha|otro dia|otra fecha|reagend|reprogram|aplaz|(entregar|recibe|recibir|pide|solicita|volver|regresar) .{0,25}(manana|lunes|martes|miercoles|jueves|viernes|sabado|proxima semana)/, dic: [/\bcita\b|fija fecha/, /regresar manana/], dice: "El cliente pidió que se lo entreguen otro día.", borrador: RECIBE },
  { re: /retencion|retenid/, dic: /reten/, dice: "Alguien pidió retener el paquete.", borrador: OTRA },
  { re: /factura|soporte/, dic: /factura/, dice: "El cliente pide la factura o un soporte.", borrador: RECHAZO },
  { re: /no (contesta|responde|atiende)|sin contacto|(telefono|celular) (apagado|errado|no )|buzon|no (localizable|se logra contact)/, dic: [/no contesta|localizable/, /no (se )?encuentra|no hay quien reciba|ausente/], dice: "Llamaron al cliente y no contestó.", borrador: RECIBE },
  { re: /rechaz|rehus|se (nego|niega)|no (lo |la )?(quiere|quiso|desea|acepta|recibe|recibio)\b|cancelad|desist|devolver|devolucion/, dic: /nego|rehusado|rehusa|no quiere|no quiso|no desea|no le interesa|rechaza/, dice: "El cliente no quiso recibir el pedido.", borrador: RECHAZO },
  { re: /\bcerrado\b|(casa|puerta|oficina|tienda|empresa) (esta |estaba )?cerrada|ausente|nadie|no (hay|habia) (quien|nadie|persona)|no (se )?(encuentra|encontraba|estaba|esta)\b|no (abren|salen|sale)/, dic: /no hay quien reciba|ausente|no se encuentra|cerrad/, dice: "Fueron y no había quien recibiera.", borrador: RECIBE },
];

/** Busca el nombre de una transportadora dentro del texto; null si no hay una sola. */
export function detectar(texto: string, nombres: string[]): string | null {
  const t = ` ${limpio(texto)} `;
  const v = nombres.filter((n) => {
    const c = limpio(n.replace(/\(.*\)/, "")), sigla = limpio(n.match(/\((.*)\)/)?.[1] ?? "");
    if (sigla && t.includes(` ${sigla} `)) return true;
    if (/^[a-z]+\d/.test(c) && t.includes(` ${c.split(" ")[0]} `)) return true;
    // "punto" también es "punto de encuentro".
    if (c === "punto") return /transportadora punto|^ punto (?!de )/.test(t);
    // "envia" también es un verbo: solo cuenta si nombra a la transportadora.
    return c === "envia" ? /transportadora envia|envia colvanes|^ envia /.test(t) : t.includes(` ${c} `);
  });
  return v.length === 1 ? v[0] : null;
}

export function leerNovedad(texto: string, dic: Diccionario | null, comunes: Novedad[]): LecturaPais {
  const t = limpio(texto);
  const lista = dic?.novedades ?? comunes;
  const hallazgos: HallazgoPais[] = [];
  const poner = (novedad: Novedad | null, dice: string, borrador: string, comun = !dic) => {
    if (novedad ? !hallazgos.some((h) => h.novedad === novedad) : !hallazgos.length) hallazgos.push({ novedad, dice, borrador, comun });
  };
  const buscar = (en: Novedad[], d: RegExp | RegExp[]) => [d].flat().flatMap((r) => en.filter((n) => r.test(limpio(n.nombre)))).filter((n, i, v) => v.indexOf(n) === i);
  // Primero el nombre exacto del diccionario, completo o por partes ("a / b").
  const exactas = lista.flatMap((n) => [n.nombre, ...n.nombre.split(/\s[/—]\s|\(|\)/)].map(limpio).filter((x) => x.length > 7).map((x) => ({ x, n }))).filter(({ x }) => t.includes(x)).sort((a, b) => b.x.length - a.x.length);
  for (const { x, n } of exactas) {
    const idea = IDEAS.find((i) => i.re.test(x));
    poner(n, idea?.dice ?? n.significa, n.quien === "tienda" ? idea?.borrador ?? RECIBE : "");
  }
  for (const i of IDEAS) {
    if (!i.re.test(t)) continue;
    const v = buscar(lista, i.dic);
    if (!v.length && !hallazgos.length) {
      const c = buscar(comunes, i.dic)[0] ?? null;
      poner(c, i.dice, i.borrador, true);
      continue;
    }
    // Primera o segunda visita: la segunda la tiene que resolver la tienda.
    if (v.length > 1 && !/segund|\b2\b/.test(t)) v.sort((a, b) => Number(b.nombre.includes("primera")) - Number(a.nombre.includes("primera")));
    for (const n of v) poner(n, i.dice, n.quien === "tienda" ? i.borrador : "");
  }
  const estado = dic?.estados.find(([e]) => e.split(/\s\/\s|\(|\)/).map(limpio).some((x) => x.length > 5 && (t === x || t.startsWith(`${x} `) || t.endsWith(` ${x}`)))) ?? null;
  return { hallazgos: hallazgos.slice(0, 5), estado, sinMovimiento: /sin movimiento|no (se mueve|avanza|registra movimiento|presenta movimiento)|(detenid|estancad|quiet)[oa]/.test(t) };
}
