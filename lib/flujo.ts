import { diasEntre, f1 } from "@/lib/formato";
import { armarKpis, estadoKpi, type Kpi } from "@/lib/kpis";
import { nombreTransportadora, type Bolsa, type EntregaVivo, type GuiaVivo, type NovedadVivo, type PedidoVivo, type RecaudoVivo } from "@/lib/medir";
import type { Est } from "@/lib/paises";

export type EtapaId = "recibido" | "confirmado" | "montaje" | "despachado" | "transito" | "novedad" | "cierre" | "recaudo";

export type Pieza = {
  clave: string;
  numero: string;
  ciudad: string | null;
  transportadora: string | null;
  dias: number | null;
  valor: number | null;
  moneda: string | null;
  pais: string;
  pedido: string | null;
  guia: string | null;
  nota: string;
};

export type Etapa = {
  id: EtapaId;
  nombre: string;
  ahora: number | null;
  pasaron: number | null;
  dinero: number | null;
  moneda: string | null;
  dias: number | null;
  diasNota: string;
  semaforo: Est;
  meta: string;
  nota: string;
  piezas: Pieza[];
};

export type Evento = { cuando: string; titulo: string; texto: string };

const ORDEN: EtapaId[] = ["recibido", "confirmado", "montaje", "despachado", "transito", "novedad", "cierre", "recaudo"];

export function ordenEtapas(): EtapaId[] {
  return ORDEN;
}

function prom(xs: number[]): number | null {
  if (!xs.length) return null;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

function dineroDe(filas: { valor: number | null; moneda: string | null }[]): { dinero: number | null; moneda: string | null; nota: string } {
  const con = filas.filter((v): v is { valor: number; moneda: string | null } => v.valor != null);
  if (!con.length) return { dinero: null, moneda: null, nota: "Sin valor en dinero en esta etapa." };
  const monedas = new Set(con.map((v) => v.moneda || "sin moneda"));
  if (monedas.size > 1) return { dinero: null, moneda: null, nota: "Hay varias monedas: no se suman." };
  return { dinero: con.reduce((a, v) => a + v.valor, 0), moneda: con[0].moneda, nota: "" };
}

function kpi(pais: string, id: string, bolsa: Bolsa | null): Kpi | null {
  if (pais === "Todos") return null;
  return armarKpis(pais, "Todas", bolsa).find((k) => k.id === id) ?? null;
}

function semDe(k: Kpi | null, siNo: Est = "pendiente"): Est {
  return k && k.valor != null ? estadoKpi(k) : siNo;
}

function piezaPedido(p: PedidoVivo, dias: number | null, nota: string): Pieza {
  return {
    clave: `p-${p.id}`,
    numero: p.pedido_externo || `pedido ${p.id}`,
    ciudad: p.ciudad,
    transportadora: null,
    dias,
    valor: p.valor,
    moneda: p.moneda,
    pais: p.pais,
    pedido: p.pedido_externo,
    guia: null,
    nota,
  };
}

function piezaGuia(g: GuiaVivo, dias: number | null, nota: string, valor: number | null, moneda: string | null): Pieza {
  return {
    clave: `g-${g.id}`,
    numero: g.numero_guia || g.pedido_externo || `guía ${g.id}`,
    ciudad: g.ciudad,
    transportadora: g.transportadora ? nombreTransportadora(g.transportadora, g.pais) : null,
    dias,
    valor,
    moneda,
    pais: g.pais,
    pedido: g.pedido_externo,
    guia: g.numero_guia,
    nota,
  };
}

function vacia(parcial: Omit<Etapa, "piezas"> & { piezas?: Pieza[] }): Etapa {
  return { piezas: [], ...parcial };
}

export function armarFlujo(bolsa: Bolsa | null, pais: string, tr: string, hoy = new Date()): Etapa[] {
  const etiqueta = pais === "Todos" ? "todos los países" : pais;
  if (!bolsa) {
    return ORDEN.map((id) => vacia({
      id,
      nombre: NOMBRE[id],
      ahora: null,
      pasaron: null,
      dinero: null,
      moneda: null,
      dias: null,
      diasNota: "Pendiente de datos",
      semaforo: "pendiente",
      meta: META[id],
      nota: `Pendiente de datos para ${etiqueta}: el flujo solo cuenta filas en vivo y ahora no hay lectura.`,
    }));
  }

  const pedidos = bolsa.pedidos.filter((p) => pais === "Todos" || p.pais === pais);
  const guias = bolsa.guias.filter((g) => (pais === "Todos" || g.pais === pais) && (tr === "Todas" || nombreTransportadora(g.transportadora, g.pais) === tr));
  const novedades = bolsa.novedades.filter((n) => (pais === "Todos" || n.pais === pais) && (tr === "Todas" || nombreTransportadora(n.transportadora, n.pais) === tr));
  const entregas = bolsa.entregas.filter((e) => (pais === "Todos" || e.pais === pais) && (tr === "Todas" || nombreTransportadora(e.transportadora, e.pais) === tr));
  const recaudos = bolsa.recaudos.filter((r) => (pais === "Todos" || r.pais === pais) && (tr === "Todas" || !r.transportadora || nombreTransportadora(r.transportadora, r.pais) === tr));
  const hay = pedidos.length + guias.length + novedades.length + recaudos.length > 0;
  if (!hay) {
    return ORDEN.map((id) => vacia({
      id,
      nombre: NOMBRE[id],
      ahora: null,
      pasaron: null,
      dinero: null,
      moneda: null,
      dias: null,
      diasNota: "Pendiente de datos",
      semaforo: "pendiente",
      meta: META[id],
      nota: `Pendiente de datos para ${etiqueta}.`,
    }));
  }

  const hoyIso = hoy.toISOString();
  const kDes = kpi(pais, "despacho", bolsa);
  const kEnt = kpi(pais, "entrega", bolsa);
  const kDev = kpi(pais, "devolucion", bolsa);
  const kNov = kpi(pais, "novedad", bolsa);
  const kRes = kpi(pais, "resueltas", bolsa);
  const kDia = kpi(pais, "dias", bolsa);

  const recibidos = pedidos.filter((p) => p.estado === "recibido");
  const confirmados = pedidos.filter((p) => p.estado === "confirmado");
  const edadRec = recibidos.map((p) => diasEntre(p.fecha_pedido, hoyIso)).filter((n): n is number => n != null);

  const abiertas = novedades.filter((n) => n.resultado === "abierta" || n.resultado === "retenida");
  const cerradasNov = novedades.filter((n) => n.resultado === "solucionada" || n.resultado === "redireccionada" || n.resultado === "no_solucionada" || n.resultado === "cancelada");
  const diasNov = novedades
    .map((n) => (n.fecha_novedad && n.fecha_cierre ? diasEntre(n.fecha_novedad, n.fecha_cierre) : null))
    .filter((n): n is number => n != null);

  const guiaEtapa = (g: GuiaVivo): "despachado" | "transito" | "novedad" | "entregado" | "devuelto" | "cancelada" | "otro" => {
    const num = g.numero_guia;
    if (num && abiertas.some((n) => n.numero_guia === num)) return "novedad";
    if (g.estado === "cancelada") return "cancelada";
    if (g.estado === "con_novedad") return "novedad";
    if (g.estado === "en_transito" || g.estado === "en_oficina") return "transito";
    if (g.estado === "creada") return "despachado";
    if (g.estado === "entregada") return "entregado";
    if (g.estado === "devuelta") return "devuelto";
    return "otro";
  };

  const recPorGuia = new Map<string, RecaudoVivo[]>();
  for (const r of recaudos) {
    if (!r.numero_guia) continue;
    const lista = recPorGuia.get(r.numero_guia) ?? [];
    lista.push(r);
    recPorGuia.set(r.numero_guia, lista);
  }

  const enDespacho: GuiaVivo[] = [];
  const enTransito: GuiaVivo[] = [];
  const enNovedadGuia: GuiaVivo[] = [];
  const entregadas: GuiaVivo[] = [];
  const devueltas: GuiaVivo[] = [];
  const enRecaudo: GuiaVivo[] = [];
  let canceladas = 0;
  for (const g of guias) {
    const etapa = guiaEtapa(g);
    if (etapa === "cancelada") canceladas += 1;
    else if (etapa === "despachado") enDespacho.push(g);
    else if (etapa === "transito") enTransito.push(g);
    else if (etapa === "novedad") enNovedadGuia.push(g);
    else if (etapa === "entregado") {
      if (g.numero_guia && recPorGuia.has(g.numero_guia)) enRecaudo.push(g);
      else entregadas.push(g);
    } else if (etapa === "devuelto") devueltas.push(g);
  }

  const sinTr = tr !== "Todas";
  const notaTr = "Pendiente de datos con este filtro: el pedido no trae transportadora hasta que existe la guía.";
  const dinRec = dineroDe(recibidos.map((p) => ({ valor: p.valor, moneda: p.moneda })));
  const dinCon = dineroDe(confirmados.map((p) => ({ valor: p.valor, moneda: p.moneda })));
  const diasCierre = entregas.map((e) => (e.resultado === "entregado" ? e.dias_entrega : null)).filter((n): n is number => n != null);
  const diasRecaudo = recaudos
    .filter((r) => r.estado !== "pagado")
    .map((r) => diasEntre(r.fecha_entrega, hoyIso))
    .filter((n): n is number => n != null);
  const promRec = prom(diasRecaudo);
  const semRec: Est = promRec == null ? "pendiente" : promRec <= 15 ? "verde" : promRec <= 20 ? "amarillo" : "rojo";
  const semCierre: Est = peor(semDe(kEnt), semDe(kDev));

  const etapas: Etapa[] = [
    {
      id: "recibido",
      nombre: NOMBRE.recibido,
      ahora: sinTr ? null : recibidos.length,
      pasaron: sinTr ? null : pedidos.length,
      dinero: sinTr ? null : dinRec.dinero,
      moneda: dinRec.moneda,
      dias: sinTr ? null : prom(edadRec),
      diasNota: sinTr ? notaTr : "Días desde la fecha del pedido, solo los que siguen sin confirmar.",
      semaforo: "pendiente",
      meta: META.recibido,
      nota: sinTr ? notaTr : `${recibidos.length} pedidos en estado recibido. ${dinRec.nota}`,
      piezas: sinTr ? [] : recibidos.map((p) => piezaPedido(p, diasEntre(p.fecha_pedido, hoyIso), "Pedido recibido, todavía sin confirmar.")),
    },
    {
      id: "confirmado",
      nombre: NOMBRE.confirmado,
      ahora: sinTr ? null : confirmados.length,
      pasaron: sinTr ? null : pedidos.filter((p) => p.estado === "confirmado" || p.estado === "despachado").length,
      dinero: sinTr ? null : dinCon.dinero,
      moneda: dinCon.moneda,
      dias: null,
      diasNota: "Pendiente de datos: la base no guarda la fecha en que se confirmó.",
      semaforo: "pendiente",
      meta: META.confirmado,
      nota: sinTr ? notaTr : "Confirmado en la base significa pedido confirmado y todavía sin guía. No se separa aquí el alistamiento.",
      piezas: sinTr ? [] : confirmados.map((p) => piezaPedido(p, null, "Confirmado y todavía sin guía.")),
    },
    {
      id: "montaje",
      nombre: NOMBRE.montaje,
      ahora: null,
      pasaron: null,
      dinero: null,
      moneda: null,
      dias: null,
      diasNota: "Pendiente de datos",
      semaforo: "pendiente",
      meta: META.montaje,
      nota: "Pendiente de datos: no hay un estado de alistamiento distinto de «confirmado». Esos pedidos se ven en la etapa anterior.",
      piezas: [],
    },
    etapaGuias("despachado", enDespacho, guias.length, "Guías en estado creada, todavía sin salir.", kDes, `Meta de despacho: ${kDes?.metaTxt ?? "95 % o más"}. ${canceladas} guías canceladas quedan fuera de las etapas activas.`),
    etapaGuias("transito", enTransito, guias.filter((g) => ["en_transito", "en_oficina", "entregada", "devuelta", "con_novedad"].includes(g.estado)).length, "Guías en tránsito o en oficina.", kDia, `Meta de días: ${kDia?.metaTxt ?? "5 días o menos"}.`),
    {
      id: "novedad",
      nombre: NOMBRE.novedad,
      ahora: abiertas.length + enNovedadGuia.filter((g) => g.estado === "con_novedad" && !abiertas.some((n) => n.numero_guia && n.numero_guia === g.numero_guia)).length,
      pasaron: novedades.length,
      ...dineroDe([
        ...abiertas.map(() => ({ valor: null as number | null, moneda: null as string | null })),
        ...enNovedadGuia.map((g) => ({ valor: g.valor_recaudo, moneda: g.moneda })),
      ]),
      dias: prom(diasNov),
      diasNota: diasNov.length ? "Días desde la novedad hasta el cierre, en las que tienen las dos fechas." : "Pendiente de datos: faltan fechas de cierre.",
      semaforo: peor(semDe(kNov), semDe(kRes)),
      meta: `${kNov?.metaTxt ?? "25 % o menos"} de guías con novedad. Resueltas: ${kRes?.metaTxt ?? "95 % o más"}.`,
      nota: `${abiertas.length} abiertas o retenidas. ${cerradasNov.length} ya tienen resultado. ${kRes?.fuente ?? ""}`,
      piezas: [
        ...abiertas.map((n) => piezaNovedad(n, hoyIso)),
        ...enNovedadGuia.filter((g) => !abiertas.some((n) => n.numero_guia && n.numero_guia === g.numero_guia)).map((g) => piezaGuia(g, diasEntre(g.fecha_creacion, hoyIso), "Guía en estado con novedad.", g.valor_recaudo, g.moneda)),
      ],
    },
    {
      id: "cierre",
      nombre: NOMBRE.cierre,
      ahora: entregadas.length + devueltas.length,
      pasaron: guias.filter((g) => g.estado === "entregada" || g.estado === "devuelta").length,
      ...dineroDe([...entregadas, ...devueltas].map((g) => ({ valor: g.valor_recaudo, moneda: g.moneda }))),
      dias: prom(diasCierre),
      diasNota: diasCierre.length ? "Días desde el envío o la guía hasta el cierre, en las entregas que traen el dato." : "Pendiente de datos de días.",
      semaforo: semCierre,
      meta: `Entrega ${kEnt?.metaTxt ?? "95 % o más"}. Devolución ${kDev?.metaTxt ?? "menos del 10 %"}.`,
      nota: `${guias.filter((g) => g.estado === "entregada").length} entregadas y ${guias.filter((g) => g.estado === "devuelta").length} devueltas en total. Las entregadas con recaudo siguen en la etapa de recaudo.`,
      piezas: [
        ...entregadas.map((g) => piezaGuia(g, diasGuia(g, entregas), "Entregada, sin fila de recaudo.", g.valor_recaudo, g.moneda)),
        ...devueltas.map((g) => piezaGuia(g, diasGuia(g, entregas), "Devuelta.", g.flete, g.moneda)),
      ],
    },
    {
      id: "recaudo",
      nombre: NOMBRE.recaudo,
      ahora: recaudos.filter((r) => r.estado !== "pagado").length,
      pasaron: recaudos.length,
      ...dineroDe(recaudos.filter((r) => r.estado !== "pagado").map((r) => ({ valor: r.valor_recaudo, moneda: r.moneda }))),
      dias: promRec,
      diasNota: promRec == null ? "Pendiente de datos: falta la fecha de entrega o no hay recaudos." : "Días que el recaudo pendiente lleva desde la entrega. Meta: 15 días o menos.",
      semaforo: semRec,
      meta: META.recaudo,
      nota: `${recaudos.filter((r) => r.estado === "pagado").length} pagados y ${recaudos.filter((r) => r.estado !== "pagado").length} pendientes.`,
      piezas: enRecaudo.map((g) => {
        const recs = g.numero_guia ? recPorGuia.get(g.numero_guia) ?? [] : [];
        const rec = recs[0];
        return piezaGuia(g, rec ? diasEntre(rec.fecha_entrega, hoyIso) : null, `Recaudo ${rec?.estado ?? "sin estado"}.`, rec?.valor_recaudo ?? g.valor_recaudo, rec?.moneda ?? g.moneda);
      }),
    },
  ];

  if (kDes && etapas[3].semaforo === "pendiente" && kDes.valor != null && !sinTr) etapas[3].semaforo = estadoKpi(kDes);
  return etapas;
}

const NOMBRE: Record<EtapaId, string> = {
  recibido: "Pedido recibido",
  confirmado: "Confirmado",
  montaje: "Montaje y alistamiento",
  despachado: "Despachado",
  transito: "En tránsito",
  novedad: "Novedad",
  cierre: "Entregado o devuelto",
  recaudo: "Recaudo",
};

const META: Record<EtapaId, string> = {
  recibido: "Sin meta de cantidad. La confirmación es del asistente del país.",
  confirmado: "Sin meta de cantidad en esta cola.",
  montaje: "Sin estado propio en la base.",
  despachado: "Despacho: 95 % o más.",
  transito: "Días de entrega: 5 o menos.",
  novedad: "Novedad: 25 % o menos. Resueltas: 95 % o más.",
  cierre: "Entrega: 95 % o más. Devolución: menos del 10 %.",
  recaudo: "15 días o menos desde la entrega.",
};

function peor(a: Est, b: Est): Est {
  const peso: Record<Est, number> = { rojo: 3, amarillo: 2, verde: 1, pendiente: 0 };
  return peso[a] >= peso[b] ? a : b;
}

function etapaGuias(id: "despachado" | "transito", lista: GuiaVivo[], pasaron: number, notaPieza: string, k: Kpi | null, meta: string): Etapa {
  const dias = lista.map((g) => diasEntre(g.fecha_creacion, new Date().toISOString())).filter((n): n is number => n != null);
  const din = dineroDe(lista.map((g) => ({ valor: g.valor_recaudo ?? g.flete, moneda: g.moneda })));
  return {
    id,
    nombre: NOMBRE[id],
    ahora: lista.length,
    pasaron,
    dinero: din.dinero,
    moneda: din.moneda,
    dias: prom(dias),
    diasNota: lista.length ? "Días desde la creación de la guía, los que siguen en esta etapa." : "No hay guías en esta etapa ahora: no se calcula un tiempo de permanencia.",
    semaforo: semDe(k),
    meta,
    nota: din.nota,
    piezas: lista.map((g) => piezaGuia(g, diasEntre(g.fecha_creacion, new Date().toISOString()), notaPieza, g.valor_recaudo ?? g.flete, g.moneda)),
  };
}

function piezaNovedad(n: NovedadVivo, hoyIso: string): Pieza {
  return {
    clave: `n-${n.id}`,
    numero: n.numero_guia || `novedad ${n.id}`,
    ciudad: n.ciudad,
    transportadora: n.transportadora ? nombreTransportadora(n.transportadora, n.pais) : null,
    dias: diasEntre(n.fecha_novedad, n.fecha_cierre || hoyIso),
    valor: null,
    moneda: null,
    pais: n.pais,
    pedido: null,
    guia: n.numero_guia,
    nota: `${n.resultado ?? "sin resultado"}${n.motivo ? `. ${n.motivo}` : ""}`,
  };
}

function diasGuia(g: GuiaVivo, entregas: EntregaVivo[]): number | null {
  const e = entregas.find((x) => x.numero_guia && x.numero_guia === g.numero_guia);
  if (e?.dias_entrega != null) return e.dias_entrega;
  return diasEntre(g.fecha_creacion, g.fecha_estado_final);
}

export function eventosDe(bolsa: Bolsa, pieza: Pieza): Evento[] {
  const eventos: Evento[] = [];
  const pedidos = bolsa.pedidos.filter((p) => pieza.pedido && p.pedido_externo === pieza.pedido);
  const guias = bolsa.guias.filter((g) => (pieza.guia && g.numero_guia === pieza.guia) || (pieza.pedido && g.pedido_externo === pieza.pedido));
  const numeros = new Set(guias.map((g) => g.numero_guia).filter(Boolean) as string[]);
  if (pieza.guia) numeros.add(pieza.guia);
  const novedades = bolsa.novedades.filter((n) => n.numero_guia && numeros.has(n.numero_guia));
  const entregas = bolsa.entregas.filter((e) => e.numero_guia && numeros.has(e.numero_guia));
  const recaudos = bolsa.recaudos.filter((r) => r.numero_guia && numeros.has(r.numero_guia));
  for (const p of pedidos) {
    eventos.push({ cuando: p.fecha_pedido ?? "", titulo: "Pedido", texto: `Estado ${p.estado}. ${p.ciudad ?? "sin ciudad"}.` });
  }
  for (const g of guias) {
    eventos.push({ cuando: g.fecha_creacion ?? "", titulo: "Guía creada", texto: `${g.numero_guia ?? "sin número"} · ${nombreTransportadora(g.transportadora, g.pais)} · ${g.estado}.` });
    if (g.fecha_estado_final) eventos.push({ cuando: g.fecha_estado_final, titulo: "Estado final de la guía", texto: g.estado });
  }
  for (const n of novedades) {
    eventos.push({ cuando: (n.fecha_novedad ?? "").slice(0, 10), titulo: "Novedad", texto: `${n.resultado ?? "sin resultado"}${n.motivo ? `. ${n.motivo}` : ""}` });
    if (n.fecha_primer_contacto) eventos.push({ cuando: n.fecha_primer_contacto.slice(0, 10), titulo: "Primer contacto", texto: "Quedó registrado el primer contacto de la novedad." });
    if (n.fecha_cierre) eventos.push({ cuando: n.fecha_cierre.slice(0, 10), titulo: "Cierre de la novedad", texto: n.resultado ?? "" });
  }
  for (const e of entregas) {
    eventos.push({ cuando: e.fecha_final ?? "", titulo: e.resultado === "entregado" ? "Entregado" : "Devuelto", texto: e.dias_entrega != null ? `${f1(e.dias_entrega)} días.` : "Sin días registrados." });
  }
  for (const r of recaudos) {
    eventos.push({ cuando: r.fecha_entrega ?? r.fecha_pago ?? "", titulo: "Recaudo", texto: `${r.estado}${r.valor_recaudo != null ? ` · ${r.valor_recaudo} ${r.moneda ?? ""}` : ""}` });
  }
  return eventos.filter((e) => e.titulo).sort((a, b) => a.cuando.localeCompare(b.cuando));
}

export function grosor(pasaron: number | null, max: number): number {
  if (pasaron == null || max <= 0) return 2;
  return 2 + (pasaron / max) * 10;
}
