import { diasEntre, sinTilde } from "@/lib/formato";

export type PedidoVivo = {
  id: number;
  pais: string;
  plataforma: string;
  proveedor: string | null;
  pedido_externo: string | null;
  fecha_pedido: string | null;
  departamento: string | null;
  ciudad: string | null;
  valor: number | null;
  moneda: string | null;
  estado: string;
  motivo: string | null;
};

export type GuiaVivo = {
  id: number;
  pais: string;
  plataforma: string;
  transportadora: string | null;
  numero_guia: string | null;
  pedido_externo: string | null;
  departamento: string | null;
  ciudad: string | null;
  fecha_creacion: string | null;
  fecha_estado_final: string | null;
  estado: string;
  flete: number | null;
  valor_recaudo: number | null;
  moneda: string | null;
};

export type NovedadVivo = {
  id: number;
  pais: string;
  plataforma: string;
  transportadora: string | null;
  numero_guia: string | null;
  ciudad: string | null;
  fecha_novedad: string | null;
  motivo: string | null;
  tipo: string | null;
  resultado: string | null;
  fecha_primer_contacto: string | null;
  fecha_cierre: string | null;
};

export type EntregaVivo = {
  id: number;
  pais: string;
  plataforma: string;
  transportadora: string | null;
  numero_guia: string | null;
  ciudad: string | null;
  fecha_final: string | null;
  resultado: string;
  dias_entrega: number | null;
  flete_ida: number | null;
  moneda: string | null;
};

export type RecaudoVivo = {
  id: number;
  pais: string;
  plataforma: string;
  numero_guia: string | null;
  transportadora: string | null;
  valor_recaudo: number | null;
  moneda: string | null;
  fecha_entrega: string | null;
  fecha_pago: string | null;
  estado: string;
};

export type DespachoVivo = {
  pais: string;
  fecha: string;
  pedidos_recibidos: number | null;
  pedidos_confirmados: number | null;
  cancelados_antes_envio: number | null;
  guias_creadas: number | null;
  entregados: number | null;
  devoluciones: number | null;
  novedades_abiertas: number | null;
  novedades_solucionadas: number | null;
  novedades_retenidas: number | null;
  flete_ida_devoluciones: number | null;
  recaudo_dia: number | null;
  fuente: string | null;
};

export type Bolsa = {
  pedidos: PedidoVivo[];
  guias: GuiaVivo[];
  novedades: NovedadVivo[];
  entregas: EntregaVivo[];
  recaudos: RecaudoVivo[];
  despacho: DespachoVivo[];
};

export type Medida = {
  pedidos: number;
  cancelados: number;
  guias: number;
  entregados: number;
  devueltos: number;
  conNovedad: number;
  hayRegistroNovedad: boolean;
  dias: number | null;
  fleteTotal: number;
  fletePerdido: number;
  hayFlete: boolean;
  novedades: number;
  novedadesCerradas: number;
  recaudoDias: number | null;
  recaudoPendiente: number;
  moneda: string | null;
};

export function bolsaVacia(): Bolsa {
  return { pedidos: [], guias: [], novedades: [], entregas: [], recaudos: [], despacho: [] };
}

export function nombreTransportadora(raw: string | null | undefined, pais?: string): string {
  if (!raw) return "Sin transportadora";
  const s = sinTilde(raw).toUpperCase().replace(/\s+/g, " ").trim();
  if (s === "TODAS" || s === "TODAS LAS TRANSPORTADORAS") return "Todas";
  if (s.includes("ENVIA")) return "Envía";
  if (s.includes("INTER")) return "Interrapidísimo";
  if (s.includes("COORDIN")) return "Coordinadora";
  if (s.includes("DOMINA")) return "Domina";
  if (s.includes("SERVI") && (pais === "Ecuador" || s.includes("ECUADOR"))) return "Servientrega (Ecuador)";
  if (s.includes("SERVI")) return "Servientrega";
  if (s.includes("99")) return "99 Minutos";
  if (s.includes("CAEX") || s.includes("CARGO EXPRESO")) return "Cargo Expreso (CAEX)";
  if (s.includes("FORZA")) return "Forza";
  if (s.includes("MOOVIN")) return "Moovin";
  if (s.includes("URBAN")) return "Urbanbox";
  if (s.includes("BOXFUL")) return "Drop / Boxful";
  if (s === "DROP" || s.startsWith("DROP ")) return "Drop / Boxful";
  if (s.includes("WYN")) return "WYN (Wyn Mail America)";
  if (s.includes("CORREOS")) return "Correos Costa Rica";
  if (s.includes("PUERTA")) return "Puerta a Puerta";
  if (s.includes("RED LOG")) return "Red Logistic";
  if (s.includes("SWAYP")) return "Swayp";
  if (s.includes("ALIDRIVER") || s.includes("ALI DRIVER")) return "Alidriver";
  if (s.includes("SHALOM")) return "Shalom";
  if (s.includes("GINTR")) return "Gintracom";
  if (s.includes("LAAR")) return "Laarcourier";
  if (s.includes("TCC")) return "TCC";
  if (s.includes("PACKING")) return "Packing to go";
  return raw.trim();
}

function coincideTr(raw: string | null | undefined, tr: string, pais: string): boolean {
  if (tr === "Todas") return true;
  return nombreTransportadora(raw, pais) === tr;
}

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

export function medir(bolsa: Bolsa, pais: string, tr: string): Medida {
  const pedidos = bolsa.pedidos.filter((p) => p.pais === pais);
  const pedidosTr = pedidos;
  const guias = bolsa.guias.filter((g) => g.pais === pais && coincideTr(g.transportadora, tr, pais));
  const entregas = bolsa.entregas.filter((e) => e.pais === pais && coincideTr(e.transportadora, tr, pais));
  const novedades = bolsa.novedades.filter((n) => n.pais === pais && coincideTr(n.transportadora, tr, pais));
  const recaudos = bolsa.recaudos.filter((r) => r.pais === pais);

  const cancelados = pedidosTr.filter((p) => p.estado === "cancelado").length;
  const entregadasGuia = guias.filter((g) => g.estado === "entregada");
  const devueltasGuia = guias.filter((g) => g.estado === "devuelta");
  const usarEntregas = entregas.length > 0;
  const entregados = usarEntregas ? entregas.filter((e) => e.resultado === "entregado").length : entregadasGuia.length;
  const devueltos = usarEntregas ? entregas.filter((e) => e.resultado === "devuelto").length : devueltasGuia.length;

  let dias: number | null = null;
  if (usarEntregas) {
    const conDias = entregas.filter((e) => e.resultado === "entregado" && e.dias_entrega != null);
    if (conDias.length) dias = conDias.reduce((a, e) => a + (e.dias_entrega ?? 0), 0) / conDias.length;
  } else {
    const conDias = entregadasGuia
      .map((g) => diasEntre(g.fecha_creacion, g.fecha_estado_final))
      .filter((d): d is number => d != null);
    if (conDias.length) dias = conDias.reduce((a, d) => a + d, 0) / conDias.length;
  }

  const guiasNovedad = new Set<string>();
  for (const n of novedades) {
    if (n.numero_guia) guiasNovedad.add(n.numero_guia);
    else guiasNovedad.add(`id-${n.id}`);
  }
  const estadoNovedad = guias.filter((g) => g.estado === "con_novedad").length;
  const hayRegistroNovedad = novedades.length > 0 || estadoNovedad > 0;
  const conNovedad = novedades.length > 0 ? guiasNovedad.size : estadoNovedad;

  const fletesGuia = guias.map((g) => g.flete).filter((v): v is number => v != null);
  const fletesDevGuia = devueltasGuia.map((g) => g.flete).filter((v): v is number => v != null);
  const fletesCierre = entregas.map((e) => e.flete_ida).filter((v): v is number => v != null);
  const fletesDevCierre = entregas.filter((e) => e.resultado === "devuelto").map((e) => e.flete_ida).filter((v): v is number => v != null);
  const fletes = fletesGuia.length ? fletesGuia : fletesCierre;
  const fletesDev = fletesDevGuia.length ? fletesDevGuia : fletesDevCierre;

  const cerradas = novedades.filter((n) => n.resultado === "solucionada" || n.resultado === "redireccionada").length;
  const pagos = recaudos
    .map((r) => (r.estado === "pagado" ? diasEntre(r.fecha_entrega, r.fecha_pago) : null))
    .filter((d): d is number => d != null);
  const pendiente = recaudos
    .filter((r) => r.estado === "pendiente" || r.estado === "vencido" || r.estado === "en_reclamo")
    .reduce((a, r) => a + (r.valor_recaudo ?? 0), 0);
  const moneda = guias.find((g) => g.moneda)?.moneda ?? pedidos.find((p) => p.moneda)?.moneda ?? recaudos.find((r) => r.moneda)?.moneda ?? null;

  return {
    pedidos: tr === "Todas" ? pedidosTr.length : 0,
    cancelados: tr === "Todas" ? cancelados : 0,
    guias: guias.length,
    entregados,
    devueltos,
    conNovedad,
    hayRegistroNovedad,
    dias,
    fleteTotal: fletes.reduce((a, n) => a + n, 0),
    fletePerdido: fletesDev.reduce((a, n) => a + n, 0),
    hayFlete: fletes.length > 0,
    novedades: novedades.length,
    novedadesCerradas: cerradas,
    recaudoDias: pagos.length ? pagos.reduce((a, n) => a + n, 0) / pagos.length : null,
    recaudoPendiente: tr === "Todas" ? pendiente : 0,
    moneda,
  };
}

export function transportadorasVivas(bolsa: Bolsa, pais: string): string[] {
  const set = new Set<string>();
  for (const g of bolsa.guias) if (g.pais === pais && g.transportadora) set.add(nombreTransportadora(g.transportadora, pais));
  for (const e of bolsa.entregas) if (e.pais === pais && e.transportadora) set.add(nombreTransportadora(e.transportadora, pais));
  for (const n of bolsa.novedades) if (n.pais === pais && n.transportadora) set.add(nombreTransportadora(n.transportadora, pais));
  return [...set].filter((n) => n !== "Sin transportadora" && n !== "Todas").sort((a, b) => a.localeCompare(b, "es"));
}

export function numCampo(v: unknown): number | null {
  return num(v);
}
