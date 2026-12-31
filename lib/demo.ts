"use client";

import { useEffect, useMemo, useState } from "react";
import type { Bolsa, EntregaVivo, GuiaVivo, NovedadVivo, PedidoVivo, RecaudoVivo } from "@/lib/medir";
import { useLinea, type Linea } from "@/lib/use-linea";

/**
 * Modo demostración: pedidos ficticios generados en el navegador, en todos los países.
 * No escribe nada en la base. Se activa con ?demo=1 y se apaga quitando el parámetro.
 */
type Conf = { pais: string; peso: number; moneda: string; plataformas: string[]; transp: string[]; ciudades: string[]; ticket: number };
const CONF: Conf[] = [
  { pais: "Colombia", peso: 10, moneda: "COP", plataformas: ["mastershop", "effi"], transp: ["Swayp", "Envía", "Coordinadora", "Interrapidísimo"], ciudades: ["Bogotá", "Medellín", "Cali", "Barranquilla", "Bucaramanga", "Cartagena"], ticket: 120000 },
  { pais: "Guatemala", peso: 6, moneda: "Q", plataformas: ["effi", "drop"], transp: ["Forza", "Cargo Expreso (CAEX)"], ciudades: ["Ciudad de Guatemala", "Quetzaltenango", "Escuintla"], ticket: 290 },
  { pais: "Honduras", peso: 4, moneda: "L", plataformas: ["drop"], transp: ["Forza", "Cargo Expreso (CAEX)", "Moovin", "Urbanbox"], ciudades: ["Tegucigalpa", "San Pedro Sula", "La Ceiba"], ticket: 950 },
  { pais: "Nicaragua", peso: 3, moneda: "C$", plataformas: ["drop"], transp: ["Drop / Boxful"], ciudades: ["Managua", "León", "Masaya"], ticket: 1400 },
  { pais: "Costa Rica", peso: 4, moneda: "₡", plataformas: ["effi"], transp: ["Moovin", "Red Logistic"], ciudades: ["San José", "Alajuela", "Heredia"], ticket: 19000 },
  { pais: "Perú", peso: 7, moneda: "S/", plataformas: ["mastershop"], transp: ["Swayp", "Alidriver", "Shalom"], ciudades: ["Lima", "Arequipa", "Trujillo"], ticket: 130 },
  { pais: "Ecuador", peso: 3, moneda: "USD", plataformas: ["effi"], transp: ["Gintracom", "Servientrega", "Laarcourier"], ciudades: ["Quito", "Guayaquil", "Cuenca"], ticket: 35 },
  { pais: "República Dominicana", peso: 4, moneda: "RD$", plataformas: ["effi"], transp: ["Gintracom"], ciudades: ["Santo Domingo", "Santiago", "La Romana"], ticket: 2100 },
  { pais: "Venezuela", peso: 6, moneda: "USD", plataformas: ["dropanas"], transp: ["MRW", "Zoom", "Tealca"], ciudades: ["Caracas", "Maracaibo", "Valencia", "Barquisimeto"], ticket: 32 },
  { pais: "Chile", peso: 3, moneda: "CLP", plataformas: ["dropi"], transp: ["Blue Express", "Starken"], ciudades: ["Santiago", "Valparaíso", "Concepción"], ticket: 25000 },
];

function azar(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dia = (ms: number) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
const hora = (ms: number) => `${dia(ms)}T${new Date(ms).toLocaleTimeString("en-GB", { timeZone: "America/Bogota", hour12: false })}-05:00`;

export function bolsaDemo(extra: number, ahora = Date.now()): Bolsa {
  const r = azar(20261208);
  const pedidos: PedidoVivo[] = [];
  const guias: GuiaVivo[] = [];
  const novedades: NovedadVivo[] = [];
  const entregas: EntregaVivo[] = [];
  const recaudos: RecaudoVivo[] = [];
  let id = 1;
  const elegir = <T,>(l: T[]) => l[Math.floor(r() * l.length)];

  const crear = (c: Conf, ms: number, forzarAbierto = false) => {
    const n = id++;
    const ciudad = elegir(c.ciudades);
    const plataforma = elegir(c.plataformas);
    const transportadora = elegir(c.transp);
    const ref = `${(31900 + n).toString(16).toUpperCase()}${c.pais.slice(0, 1)}`;
    const valor = Math.round(c.ticket * (0.7 + r() * 0.9));
    pedidos.push({ id: n, pais: c.pais, plataforma, proveedor: null, pedido_externo: ref, fecha_pedido: hora(ms), departamento: null, ciudad, valor, moneda: c.moneda, estado: "despachado", motivo: null });
    if (!forzarAbierto && r() < 0.06) {
      pedidos[pedidos.length - 1].estado = r() < 0.5 ? "recibido" : "confirmado";
      return;
    }
    const guia = `G${100000 + n}`;
    const creada = ms + r() * 864e5 * 0.8;
    const edad = (ahora - creada) / 864e5;
    let final: string | null = null;
    let estado = edad < 0.6 ? "creada" : "en_transito";
    if (!forzarAbierto && edad > 4 + r() * 3) {
      const res = r() < 0.86 ? "entregado" : "devuelto";
      const fin = creada + (2 + r() * 4) * 864e5;
      final = hora(Math.min(fin, ahora));
      estado = res === "entregado" ? "entregada" : "devuelta";
      entregas.push({ id: n, pais: c.pais, plataforma, transportadora, numero_guia: guia, ciudad, fecha_final: final, resultado: res, dias_entrega: (fin - creada) / 864e5, flete_ida: Math.round(c.ticket * 0.12), moneda: c.moneda });
      if (res === "entregado") recaudos.push({ id: n, pais: c.pais, plataforma, numero_guia: guia, transportadora, valor_recaudo: valor, moneda: c.moneda, fecha_entrega: final, fecha_pago: r() < 0.7 ? final : null, estado: r() < 0.7 ? "pagado" : "pendiente" });
    }
    guias.push({ id: n, pais: c.pais, plataforma, transportadora, numero_guia: guia, pedido_externo: ref, departamento: null, ciudad, fecha_creacion: hora(creada), fecha_estado_final: final, estado, flete: Math.round(c.ticket * 0.12), valor_recaudo: valor, moneda: c.moneda });
    if (r() < 0.1) {
      const abierta = estado === "en_transito";
      novedades.push({ id: n, pais: c.pais, plataforma, transportadora, numero_guia: guia, ciudad, fecha_novedad: hora(creada + 864e5), motivo: elegir(["Dirección incompleta", "Cliente no contesta", "Zona de difícil acceso"]), tipo: null, resultado: abierta ? "abierta" : "solucionada", fecha_primer_contacto: null, fecha_cierre: abierta ? null : hora(creada + 2 * 864e5) });
    }
  };

  for (const c of CONF) {
    const total = c.peso * 14;
    for (let i = 0; i < total; i++) crear(c, ahora - r() * 30 * 864e5);
    for (let i = 0; i < Math.ceil(c.peso / 2); i++) crear(c, ahora - r() * 6 * 36e5);
  }
  // Pedidos que van llegando mientras la pantalla está abierta.
  const r2 = azar(777);
  for (let i = 0; i < extra; i++) {
    const c = CONF[Math.floor(r2() * CONF.length)];
    crear(c, ahora - (extra - i) * 5000, true);
  }
  return { pedidos, guias, novedades, entregas, recaudos, despacho: [] };
}

export function enDemo(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("demo") === "1";
}

/** Igual que useLinea, pero con ?demo=1 entrega pedidos ficticios que se mueven solos. */
export function useLineaODemo(): Linea & { demo: boolean } {
  const linea = useLinea();
  const [demo, setDemo] = useState(false);
  const [extra, setExtra] = useState(0);
  useEffect(() => {
    if (!enDemo()) return;
    setDemo(true);
    const t = window.setInterval(() => setExtra((n) => (n >= 400 ? 0 : n + 1)), 5000);
    return () => window.clearInterval(t);
  }, []);
  const bolsa = useMemo(() => (demo ? bolsaDemo(extra) : null), [demo, extra]);
  if (!demo || !bolsa) return { ...linea, demo: false };
  return {
    ...linea,
    demo: true,
    estado: "en_vivo",
    nota: `Modo demostración: ${bolsa.pedidos.length} pedidos ficticios en 10 países`,
    bolsa,
    conteos: { pedidos: bolsa.pedidos.length, guias: bolsa.guias.length, novedades: bolsa.novedades.length, entregas: bolsa.entregas.length, recaudos: bolsa.recaudos.length },
  };
}
