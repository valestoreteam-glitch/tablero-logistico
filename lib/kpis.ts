import despachoRespaldo from "@/data/despacho.json";
import resumen from "@/data/resumen.json";
import unmercoJson from "@/data/unmerco.json";
import { diasCR } from "@/lib/cobertura";
import { f1, miles } from "@/lib/formato";
import { medir, nombreTransportadora, type Bolsa, type Medida } from "@/lib/medir";
import { type Est, paisPorNombre } from "@/lib/paises";

export type Kpi = {
  id: string;
  icono: string;
  nombre: string;
  valor: number | null;
  unidad: "%" | "días";
  meta: number;
  metaTxt: string;
  mayor: boolean;
  alerta: number;
  fuente: string;
  formula: string;
  accion: string;
  caja: string;
  pend: string;
  enVivo: boolean;
};

export type FilaResumen = (typeof resumen)[number];
export type UnmercoPais = (typeof unmercoJson.paises)[number];

const FUENTE_EFFI = "Historial Effi Colombia, mayo de 2024 a septiembre de 2026";
const FUENTE_UNM = "Tablero Unmerco, enero a mayo de 2026. Tasas sobre el total de pedidos: no es la fórmula oficial de entrega ni de devolución.";
const FUENTE_DESP = "Planilla del equipo, 1 al 5 de marzo de 2026: 371 guías de 513 pedidos (72,3 %). No es la medición de hoy; del 6 al 30 esa hoja no tiene datos reales.";
const FUENTE_CR = "Mapa de tiempos de Costa Rica, datos al 20 de noviembre de 2026";

export const UNMERCO = unmercoJson.paises;
export const BODEGAS_UNM = unmercoJson.bodegas;
export const RESUMEN = resumen;
export const DESPACHO_RESPALDO = despachoRespaldo;

export const ALERTAS_UNM: Record<string, string> = {
  "República Dominicana": "37,8 % de devolución sobre el total de pedidos: revisar distribuidores y logística.",
  "Costa Rica": "36,2 % de devolución; un distribuidor concentra el 79 % de los pedidos.",
  Guatemala: "Un distribuidor concentra el 89,6 % de la venta.",
  Ecuador: "Solo 5 pedidos con 8.168 unidades en el plan de junio (el tablero de ventas dice unas 10.000): muestra demasiado pequeña.",
  Perú: "24,3 % de devolución sobre 1.520 pedidos, el país con más volumen.",
  Chile: "17,1 % de devolución: por debajo de la alerta del 20 % de ese tablero, pero lejos de la meta oficial de menos del 10 %.",
};

export function estadoKpi(k: Kpi): Est {
  if (k.valor === null) return "pendiente";
  if (k.mayor) return k.valor >= k.meta ? "verde" : k.valor >= k.alerta ? "amarillo" : "rojo";
  return k.valor <= k.meta ? "verde" : k.valor <= k.alerta ? "amarillo" : "rojo";
}

export function avance(k: Kpi): number {
  if (k.valor === null) return 0;
  if (k.mayor) return Math.max(0.04, Math.min(1, k.valor / k.meta));
  if (k.valor <= k.meta) return 1;
  return Math.max(0.05, k.meta / Math.max(k.valor, 0.01));
}

export function fmtKpi(k: Kpi, v: number): string {
  return k.unidad === "%" ? `${f1(v)} %` : `${f1(v)} días`;
}

export function conteoPais(tr: string): FilaResumen | undefined {
  if (tr === "Todas") return resumen.find((r) => r.nivel === "pais_total");
  return resumen.find((r) => r.nivel === "pais" && nombreTransportadora(r.transportadora, "Colombia") === tr);
}

export function departamentosDe(tr: string): FilaResumen[] {
  return resumen
    .filter((r) => r.nivel === "departamento" && (tr === "Todas" || nombreTransportadora(r.transportadora, "Colombia") === tr))
    .sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
}

export function ciudadesDepto(departamento: string, tr: string): FilaResumen[] {
  return resumen
    .filter((r) => r.nivel === "ciudad" && r.departamento === departamento && (tr === "Todas" || nombreTransportadora(r.transportadora, "Colombia") === tr))
    .sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
}

function unmercoDe(pais: string): UnmercoPais | undefined {
  return UNMERCO.find((u) => u.pais === pais);
}

function plantilla(pend: string): Omit<Kpi, "valor" | "fuente" | "enVivo">[] {
  return [
    { id: "despacho", icono: "📦", nombre: "Despacho", unidad: "%", meta: 95, metaTxt: "95 % o más", mayor: true, alerta: 90, formula: "Guías creadas ÷ pedidos recibidos × 100", accion: "Revisar pedidos detenidos por datos incompletos, sin existencias o sin confirmar. No despachar a ciegas para subir el porcentaje.", caja: "Un despacho bajo atrasa el recaudo. Un despacho alto de pedidos mal confirmados se paga después en devoluciones.", pend },
    { id: "entrega", icono: "🚚", nombre: "Entrega", unidad: "%", meta: 95, metaTxt: "95 % o más", mayor: true, alerta: 90, formula: "Entregados ÷ (entregados + devueltos) × 100", accion: "Separar causas: rechazo, dirección, transportadora, zona o producto. Reforzar confirmación.", caja: "Cada punto que baja es flete perdido y recaudo que no entra.", pend },
    { id: "devolucion", icono: "↩️", nombre: "Devolución", unidad: "%", meta: 9.99, metaTxt: "Menos del 10 %", mayor: false, alerta: 15, formula: "Devueltos ÷ (entregados + devueltos) × 100", accion: "Si manda el rechazo, frenar el despacho no confirmado. Si manda la dirección o la zona, cambiar la ruta.", caja: "Cada devolución cuesta el flete de ida (una sola vez, sin recargo) y deja el producto quieto.", pend },
    { id: "novedad", icono: "⚠️", nombre: "Pedidos con novedad", unidad: "%", meta: 25, metaTxt: "25 % o menos", mayor: false, alerta: 35, formula: "Guías con al menos una novedad ÷ guías creadas × 100", accion: "Gestionar cada novedad el mismo día. Segundo intento en la mañana y en la tarde.", caja: "Una novedad sin gestión termina en devolución.", pend },
    { id: "dias", icono: "⏱️", nombre: "Días de entrega", unidad: "días", meta: 5, metaTxt: "5 días o menos", mayor: false, alerta: 7, formula: "Promedio de días desde la guía hasta la entrega, solo en entregados", accion: "Revisar cortes, bodega de origen y transportadora por zona.", caja: "Más días es recaudo más tarde y más rechazos.", pend },
    { id: "cancelacion", icono: "✖️", nombre: "Cancelación antes del envío", unidad: "%", meta: 5, metaTxt: "5 % o menos", mayor: false, alerta: 8, formula: "Cancelados antes del envío ÷ pedidos recibidos × 100", accion: "Acortar el tiempo entre la confirmación y la guía.", caja: "Un pedido cancelado ya costó publicidad y gestión.", pend },
    { id: "resueltas", icono: "🛠️", nombre: "Novedades resueltas", unidad: "%", meta: 95, metaTxt: "95 % o más", mayor: true, alerta: 90, formula: "Novedades cerradas con resultado ÷ novedades del período × 100", accion: "Primer contacto el mismo día en que entra la novedad.", caja: "Una novedad resuelta es recaudo salvado.", pend },
    { id: "recaudo", icono: "💵", nombre: "Días para recibir el recaudo", unidad: "días", meta: 15, metaTxt: "15 días o menos", mayor: false, alerta: 20, formula: "Días desde la entrega hasta que el dinero entra a la tienda", accion: "Reclamar lo vencido y no crecer el volumen con quien pague mal si hay alternativa.", caja: "Es plata entregada al cliente que todavía no está en la caja.", pend },
  ];
}

function armarUno(pais: string, tr: string, bolsa: Bolsa | null): Kpi[] {
  const pend = tr === "Todas" ? `Pendiente de datos para ${pais}` : `Pendiente de datos de ${tr} en ${pais}`;
  const m: Medida | null = bolsa ? medir(bolsa, pais, tr) : null;
  const vivoTxt = "En vivo · base vale-logistica";
  const co = pais === "Colombia";
  const hist = co ? conteoPais(tr) : undefined;
  const um = unmercoDe(pais);
  const umOk = !!um && (um.pedidos ?? 0) >= 10 && tr === "Todas";
  const cr = pais === "Costa Rica" ? diasCR(tr) : null;
  const cerrHist = hist && hist.entregados != null && hist.devueltos != null ? hist.entregados + hist.devueltos : 0;
  const despHist = DESPACHO_RESPALDO.filter((d) => d.pais === pais);
  const despPed = despHist.reduce((a, d) => a + (d.pedidos ?? 0), 0);
  const despGui = despHist.reduce((a, d) => a + (d.guias ?? 0), 0);
  const despachoVivo = bolsa && tr === "Todas"
    ? bolsa.despacho.filter((d) => d.pais === pais && d.pedidos_recibidos != null && d.guias_creadas != null)
    : [];

  const valores: Record<string, { valor: number | null; fuente: string; enVivo: boolean }> = {
    despacho: { valor: null, fuente: pend, enVivo: false },
    entrega: { valor: null, fuente: pend, enVivo: false },
    devolucion: { valor: null, fuente: pend, enVivo: false },
    novedad: { valor: null, fuente: pend, enVivo: false },
    dias: { valor: null, fuente: pend, enVivo: false },
    cancelacion: { valor: null, fuente: pend, enVivo: false },
    resueltas: { valor: null, fuente: pend, enVivo: false },
    recaudo: { valor: null, fuente: pend, enVivo: false },
  };

  if (m && m.pedidos > 0) {
    valores.despacho = { valor: (100 * m.guias) / m.pedidos, fuente: `${vivoTxt}. ${miles(m.guias)} guías de ${miles(m.pedidos)} pedidos recibidos.`, enVivo: true };
  } else if (despachoVivo.length) {
    const p = despachoVivo.reduce((a, d) => a + (d.pedidos_recibidos ?? 0), 0);
    const g = despachoVivo.reduce((a, d) => a + (d.guias_creadas ?? 0), 0);
    const origen = [...new Set(despachoVivo.map((d) => d.fuente).filter(Boolean))].join(" ");
    if (p > 0) valores.despacho = { valor: (100 * g) / p, fuente: `Leído de la base vale-logistica. ${g} guías de ${p} pedidos. ${origen}`, enVivo: true };
  } else if (co && tr === "Todas" && despPed > 0) {
    valores.despacho = { valor: (100 * despGui) / despPed, fuente: FUENTE_DESP, enVivo: false };
  } else if (co && tr !== "Todas") {
    valores.despacho.fuente = "No hay despacho separado por transportadora en la planilla de marzo.";
  } else {
    valores.despacho.fuente = `${pend}. La planilla diaria de despacho de respaldo solo existe de Colombia.`;
  }

  const cerrVivo = m ? m.entregados + m.devueltos : 0;
  if (m && cerrVivo > 0) {
    valores.entrega = { valor: (100 * m.entregados) / cerrVivo, fuente: `${vivoTxt}. ${miles(m.entregados)} entregados y ${miles(m.devueltos)} devueltos.`, enVivo: true };
    valores.devolucion = { valor: (100 * m.devueltos) / cerrVivo, fuente: `${vivoTxt}. ${miles(m.devueltos)} devueltos de ${miles(cerrVivo)} con estado final.`, enVivo: true };
  } else if (hist && cerrHist > 0 && hist.entregados != null && hist.devueltos != null) {
    const fuente = `${FUENTE_EFFI}. ${nombreTransportadora(hist.transportadora, "Colombia") === "Todas" ? "875 guías." : `${hist.total} guías de ${nombreTransportadora(hist.transportadora, "Colombia")}.`} ${hist.muestra === "muestra pequeña" ? "Muestra pequeña: no sirve para comparar." : `De ${hist.desde} a ${hist.hasta}.`}`;
    valores.entrega = { valor: (100 * hist.entregados) / cerrHist, fuente, enVivo: false };
    valores.devolucion = { valor: (100 * hist.devueltos) / cerrHist, fuente, enVivo: false };
  } else if (umOk && um) {
    valores.entrega = { valor: um.entrega, fuente: FUENTE_UNM, enVivo: false };
    valores.devolucion = { valor: um.devolucion, fuente: FUENTE_UNM, enVivo: false };
  } else if (um && (um.pedidos ?? 0) < 10) {
    const txt = `${FUENTE_UNM} Solo ${um.pedidos} pedidos: muestra demasiado pequeña, no se usa como indicador.`;
    valores.entrega.fuente = txt;
    valores.devolucion.fuente = txt;
  } else if (tr !== "Todas") {
    valores.entrega.fuente = "El tablero de respaldo no separa esta tasa por transportadora.";
    valores.devolucion.fuente = valores.entrega.fuente;
  }

  if (m && m.guias > 0 && m.hayRegistroNovedad) {
    valores.novedad = { valor: (100 * m.conNovedad) / m.guias, fuente: `${vivoTxt}. ${miles(m.conNovedad)} guías con novedad de ${miles(m.guias)}.`, enVivo: true };
  } else if (hist && hist.total && hist.novedad != null) {
    valores.novedad = { valor: (100 * hist.novedad) / hist.total, fuente: `${FUENTE_EFFI}. ${hist.novedad} de ${hist.total} guías.`, enVivo: false };
  } else {
    valores.novedad.fuente = `${pend}. Se mide con el historial de guías.`;
  }

  if (m && m.dias != null) {
    valores.dias = { valor: m.dias, fuente: `${vivoTxt}. Promedio de las entregas ya cerradas.`, enVivo: true };
  } else if (hist && hist.dias != null) {
    valores.dias = { valor: hist.dias, fuente: FUENTE_EFFI, enVivo: false };
  } else if (cr) {
    valores.dias = { valor: cr.dias, fuente: `${FUENTE_CR}. ${miles(cr.n)} entregas, promedio ponderado.`, enVivo: false };
  } else {
    valores.dias.fuente = `${pend}. No hay tiempos medidos.`;
  }

  if (m && m.pedidos > 0) {
    valores.cancelacion = { valor: (100 * m.cancelados) / m.pedidos, fuente: `${vivoTxt}. ${miles(m.cancelados)} cancelados de ${miles(m.pedidos)} pedidos.`, enVivo: true };
  } else {
    valores.cancelacion.fuente = `${pend}. En el historial Effi hay 1 guía cancelada entre 875, pero eso es después de creada la guía.`;
  }

  if (m && m.novedades > 0) {
    valores.resueltas = { valor: (100 * m.novedadesCerradas) / m.novedades, fuente: `${vivoTxt}. ${miles(m.novedadesCerradas)} cerradas de ${miles(m.novedades)}.`, enVivo: true };
  } else {
    valores.resueltas.fuente = pend;
  }

  if (m && m.recaudoDias != null) {
    valores.recaudo = { valor: m.recaudoDias, fuente: `${vivoTxt}. Promedio de recaudos ya pagados.`, enVivo: true };
  } else {
    valores.recaudo.fuente = `${pend}. Ni el historial Effi ni el libro traen este plazo.`;
  }

  return plantilla(pend).map((base) => {
    const v = valores[base.id];
    return { ...base, valor: v.valor, fuente: v.fuente, enVivo: v.enVivo };
  });
}

export function armarKpis(pais: string, tr: string, bolsa: Bolsa | null): Kpi[] {
  if (pais === "Todos") {
    return armarUno("Colombia", "Todas", bolsa).map((k) => ({ ...k, valor: null, fuente: "Vea el detalle: en «Todos los países» el color lo pone el país más lejos de la meta.", enVivo: false, pend: "Pendiente de datos en todos los países" }));
  }
  return armarUno(pais, tr, bolsa);
}

export function kpisPorPais(id: string, bolsa: Bolsa | null): { pais: string; kpi: Kpi }[] {
  return (["Colombia", "Guatemala", "Honduras", "Nicaragua", "Costa Rica", "Perú", "Ecuador", "República Dominicana", "Venezuela", "Chile"] as const).map((pais) => ({
    pais,
    kpi: armarUno(pais, "Todas", bolsa).find((k) => k.id === id) as Kpi,
  }));
}

export function kpiDe(pais: string, id: string, bolsa: Bolsa | null): Kpi {
  return armarUno(pais, "Todas", bolsa).find((k) => k.id === id) as Kpi;
}

export type TramoBono = { nombre: string; valor: number | null; tramo: number | null; meta: string; fuente: string };

export function tramoAlto(v: number) {
  return v < 90 ? 0 : v < 95 ? 5 : v < 97 ? 10 : 15;
}
export function tramoDev(v: number) {
  return v >= 15 ? 0 : v >= 10 ? 5 : v >= 5 ? 10 : 15;
}
export function tramoCan(v: number) {
  return v > 10 ? 0 : v > 5 ? 5 : v > 2 ? 10 : 15;
}
export function estTramo(b: number): Est {
  return b >= 10 ? "verde" : b === 5 ? "amarillo" : "rojo";
}
export function nomTramo(b: number) {
  return b === 0 ? "Lejos de la meta" : b === 5 ? "Por debajo de la meta" : b === 10 ? "Cumple la meta" : "Por encima de la meta";
}

export function bonoPais(pais: string, bolsa: Bolsa | null): { items: TramoBono[]; bono: number | null; conocidos: number; texto: string } {
  const m = bolsa ? medir(bolsa, pais, "Todas") : null;
  const kEnt = kpiDe(pais, "entrega", bolsa);
  const kDev = kpiDe(pais, "devolucion", bolsa);
  const kDes = kpiDe(pais, "despacho", bolsa);
  const kCan = kpiDe(pais, "cancelacion", bolsa);
  const oficial = m && (m.guias > 0 || m.pedidos > 0);
  const entrega = oficial && m && m.guias > 0 ? (100 * m.entregados) / m.guias : kEnt.enVivo ? kEnt.valor : kEnt.valor;
  const devolucion = oficial && m && m.guias > 0 ? (100 * m.devueltos) / m.guias : kDev.valor;
  const despacho = oficial && m && m.pedidos > 0 ? (100 * m.guias) / m.pedidos : kDes.valor;
  const cancelacion = oficial && m && m.pedidos > 0 ? (100 * m.cancelados) / m.pedidos : kCan.valor;
  const notaOficial = oficial ? "Fórmula oficial del bono, con las filas en vivo." : "Respaldo. La entrega del historial se acerca a entregados ÷ guías; en Unmerco la tasa es sobre el total de pedidos y no es la fórmula del bono.";
  const items: TramoBono[] = [
    { nombre: "Entrega", valor: entrega, tramo: entrega == null ? null : tramoAlto(entrega), meta: "95 % o más", fuente: notaOficial },
    { nombre: "Despacho", valor: despacho, tramo: despacho == null ? null : tramoAlto(despacho), meta: "95 % o más", fuente: kDes.fuente },
    { nombre: "Devolución", valor: devolucion, tramo: devolucion == null ? null : tramoDev(devolucion), meta: "Menos del 10 %", fuente: notaOficial },
    { nombre: "Cancelación", valor: cancelacion, tramo: cancelacion == null ? null : tramoCan(cancelacion), meta: "5 % o menos", fuente: kCan.fuente },
  ];
  const tramos = items.map((i) => i.tramo).filter((t): t is number => t != null);
  if (tramos.length === 0) {
    return { items, bono: null, conocidos: 0, texto: `Pendiente de datos para ${pais}: no hay ningún indicador del bono medido.` };
  }
  const menor = Math.min(...tramos);
  if (menor === 0) {
    return { items, bono: 0, conocidos: tramos.length, texto: `Con ${tramos.length} de 4 indicadores medidos, uno ya está lejos de la meta: el bono es 0 %, sin importar los demás.` };
  }
  if (tramos.length === 4) {
    return { items, bono: menor, conocidos: 4, texto: "Los cuatro indicadores están medidos: el bono es el menor de los cuatro tramos." };
  }
  return { items, bono: null, conocidos: tramos.length, texto: `Pendiente de datos para ${pais}: faltan ${4 - tramos.length} indicadores. Con los medidos, el tramo mínimo es ${menor} %.` };
}

export function reglasPais(nombre: string): { i: string; n: string; v: string; d: string }[] {
  const p = paisPorNombre(nombre);
  if (!p) return [];
  const lista = [
    { i: "🧩", n: "Plataforma de montaje", v: p.plataforma, d: `Los pedidos de ${p.nombre} se montan en ${p.plataforma}. Vigente desde el 3 de diciembre de 2026.` },
    { i: "🚚", n: "Transportadoras", v: p.pendTransp ? "Pendiente" : `${p.transp.length}`, d: p.pendTransp ? "Las transportadoras las pasará el dueño cuando se las entreguen." : `${p.transp.join(", ")}. Solo las de este país. Fuente: ${p.fuenteTr}.` },
    { i: "✂️", n: "Hora de corte", v: p.nombre === "Colombia" ? "Por bodega" : "Sin definir", d: p.corte },
    { i: "💵", n: "Anticipo a oficina", v: p.nombre === "Colombia" ? "10.000 COP" : "No hay", d: p.anticipo },
    { i: "⚡", n: "Entrega el mismo día", v: p.nombre === "Colombia" ? "Con condiciones" : "No se promete", d: p.mismoDia },
    { i: "🏬", n: "Bodegas Unmerco", v: p.nombre === "Colombia" ? "45" : "Ver detalle", d: p.bodegas },
    { i: "🎯", n: "Meta de entrega", v: "5 días o menos", d: "Meta oficial igual en todos los países. Alerta si pasa de 7 días." },
    { i: "✅", n: "Confirmación", v: "Asistente del país", d: "La confirma solo el asistente del país. Sin ella no se monta la guía." },
  ];
  if (p.direcciones) lista.push({ i: "🏠", n: "Dirección", v: "Ver detalle", d: `${p.nombre}: ${p.direcciones}` });
  return lista;
}

export function cajaColombia(tr: string): { flete: number; perdido: number; guias: number; devueltas: number; entregadas: number; prom: number } | null {
  const h = conteoPais(tr);
  if (!h || h.flete == null || h.total == null || h.devueltos == null || h.entregados == null) return null;
  return { flete: h.total * h.flete, perdido: h.devueltos * h.flete, guias: h.total, devueltas: h.devueltos, entregadas: h.entregados, prom: h.flete };
}

export function textoBrecha(k: Kpi): string {
  if (k.valor === null) return "Sin dato";
  const e = estadoKpi(k);
  if (e === "verde") return "Cumple";
  const meta = k.id === "devolucion" ? 10 : k.meta;
  const brecha = Math.abs(k.valor - meta);
  return `${f1(brecha)} ${k.unidad === "%" ? "puntos" : "días"} de brecha`;
}
