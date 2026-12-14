import { diasEntre, f1, fechaCorta, textoDinero } from "@/lib/formato";
import { nombreTransportadora, type Bolsa, type EntregaVivo, type GuiaVivo } from "@/lib/medir";

export type FilaSala = { nombre: string; texto: string };

export function paisTieneCifra(kpis: { valor: number | null }[], extra: boolean): boolean {
  return extra || kpis.some((k) => k.valor != null);
}

export function barrasDiarias(bolsa: Bolsa | null, pais: string): { fecha: string; guias: number }[] | null {
  if (!bolsa) return null;
  const mapa = new Map<string, number>();
  for (const g of bolsa.guias) {
    if ((pais !== "Todos" && g.pais !== pais) || !g.fecha_creacion) continue;
    const dia = g.fecha_creacion.slice(0, 10);
    mapa.set(dia, (mapa.get(dia) ?? 0) + 1);
  }
  const dias = [...mapa.keys()].sort();
  if (!dias.length) return null;
  return dias.slice(-12).map((fecha) => ({ fecha, guias: mapa.get(fecha) ?? 0 }));
}

export function novedadesUrgentes(bolsa: Bolsa | null, pais: string): FilaSala[] | null {
  if (!bolsa) return null;
  const todas = bolsa.novedades.filter((n) => pais === "Todos" || n.pais === pais);
  if (!todas.length) return null;
  const abiertas = todas.filter((n) => n.resultado !== "solucionada" && n.resultado !== "redireccionada");
  return abiertas.slice(0, 8).map((n) => {
    const dias = diasEntre(n.fecha_novedad, n.fecha_cierre ?? new Date().toISOString());
    const partes = [
      n.ciudad || "ciudad sin dato",
      n.transportadora ? nombreTransportadora(n.transportadora, n.pais) : "sin transportadora",
      n.motivo || n.tipo || "sin motivo",
      dias == null ? "días pendientes" : `${f1(dias)} días`,
    ];
    return { nombre: n.numero_guia || `novedad ${n.id}`, texto: partes.join(" · ") };
  });
}

/** Días sin cerrar a partir de los cuales una guía abierta cuenta como quieta. Colombia: la ficha de entregas da 1 a 5 días. */
const UMBRAL_QUIETA: Record<string, number> = { Colombia: 5 };
const UMBRAL_QUIETA_OTROS = 7;
const ABIERTA = new Set(["creada", "en_transito", "con_novedad"]);

export type GuiaQuieta = FilaSala & { dias: number; novedad: boolean; pais: string; transportadora: string; ciudad: string };

/** Guías abiertas que ya pasaron el tiempo normal de entrega, y toda guía con novedad. Las más viejas primero. */
export function guiasQuietas(bolsa: Bolsa | null, pais: string, ahora = new Date()): GuiaQuieta[] | null {
  if (!bolsa) return null;
  const hoy = ahora.toISOString();
  const filas: GuiaQuieta[] = [];
  for (const g of bolsa.guias) {
    if ((pais !== "Todos" && g.pais !== pais) || !ABIERTA.has(g.estado)) continue;
    const dias = diasEntre(g.fecha_creacion, hoy);
    if (dias == null) continue;
    const novedad = g.estado === "con_novedad";
    const umbral = UMBRAL_QUIETA[g.pais] ?? UMBRAL_QUIETA_OTROS;
    if (!novedad && dias < umbral) continue;
    const transportadora = g.transportadora ? nombreTransportadora(g.transportadora, g.pais) : "sin transportadora";
    const ciudad = g.ciudad || "ciudad sin dato";
    const partes = [
      g.pais,
      transportadora,
      ciudad,
      novedad ? "con novedad" : "sin entregar",
      `${Math.floor(dias)} días desde la guía`,
    ];
    filas.push({ nombre: g.numero_guia || g.pedido_externo || `guía ${g.id}`, texto: partes.join(" · "), dias, novedad, pais: g.pais, transportadora, ciudad });
  }
  return filas.sort((a, b) => Number(b.novedad) - Number(a.novedad) || b.dias - a.dias);
}

export function desglose(bolsa: Bolsa | null, pais: string, id: string): { nota: string; transportadoras: FilaSala[]; ciudades: FilaSala[] } {
  const vacio = { nota: `Pendiente de datos para ${pais === "Todos" ? "la sala" : pais}.`, transportadoras: [], ciudades: [] };
  if (!bolsa) return vacio;
  const guias = bolsa.guias.filter((g) => pais === "Todos" || g.pais === pais);
  const entregas = bolsa.entregas.filter((e) => pais === "Todos" || e.pais === pais);
  const novedades = bolsa.novedades.filter((n) => pais === "Todos" || n.pais === pais);
  if (id === "despacho") return porGuias(guias, "Guías creadas por transportadora. El pedido recibido no trae transportadora.");
  if (id === "entrega" || id === "devolucion") return porCierre(entregas, guias, id === "devolucion");
  if (id === "novedad") return porNovedad(guias, novedades);
  if (id === "resueltas") return porResueltas(novedades);
  if (id === "dias") return porDias(entregas, guias);
  if (id === "recaudo") return porRecaudo(bolsa, pais);
  if (id === "flete") return porFlete(guias, entregas);
  return vacio;
}

function porGuias(guias: GuiaVivo[], nota: string) {
  if (!guias.length) return { nota: "Pendiente de datos.", transportadoras: [], ciudades: [] };
  return {
    nota,
    transportadoras: contar(guias.map((g) => nombreTransportadora(g.transportadora, g.pais))),
    ciudades: contar(guias.map((g) => g.ciudad || "ciudad sin dato")),
  };
}

function porCierre(entregas: EntregaVivo[], guias: GuiaVivo[], devolver: boolean) {
  const base = entregas.length
    ? entregas.map((e) => ({
        tr: nombreTransportadora(e.transportadora, e.pais),
        ciudad: e.ciudad || "ciudad sin dato",
        ok: e.resultado === "entregado",
        mal: e.resultado === "devuelto",
      }))
    : guias.filter((g) => g.estado === "entregada" || g.estado === "devuelta").map((g) => ({
        tr: nombreTransportadora(g.transportadora, g.pais),
        ciudad: g.ciudad || "ciudad sin dato",
        ok: g.estado === "entregada",
        mal: g.estado === "devuelta",
      }));
  if (!base.length) return { nota: "Pendiente de datos.", transportadoras: [], ciudades: [] };
  const nota = devolver ? "Devolución sobre entregados más devueltos." : "Entrega sobre entregados más devueltos.";
  return {
    nota,
    transportadoras: tasas(base, (f) => f.tr, devolver),
    ciudades: tasas(base, (f) => f.ciudad, devolver).slice(0, 8),
  };
}

function tasas(filas: { tr: string; ciudad: string; ok: boolean; mal: boolean }[], clave: (f: { tr: string; ciudad: string }) => string, devolver: boolean): FilaSala[] {
  const mapa = new Map<string, { ok: number; mal: number }>();
  for (const f of filas) {
    const k = clave(f);
    const prev = mapa.get(k) ?? { ok: 0, mal: 0 };
    if (f.ok) prev.ok += 1;
    if (f.mal) prev.mal += 1;
    mapa.set(k, prev);
  }
  return [...mapa.entries()]
    .map(([nombre, v]) => {
      const total = v.ok + v.mal;
      const pct = total ? ((devolver ? v.mal : v.ok) / total) * 100 : null;
      return { nombre, texto: pct == null ? "Pendiente de datos" : `${f1(pct)} % · ${total}`, total };
    })
    .sort((a, b) => b.total - a.total)
    .map(({ nombre, texto }) => ({ nombre, texto }));
}

function porNovedad(guias: GuiaVivo[], novedades: Bolsa["novedades"]) {
  if (!guias.length && !novedades.length) return { nota: "Pendiente de datos.", transportadoras: [], ciudades: [] };
  const con = new Set(novedades.map((n) => n.numero_guia).filter(Boolean) as string[]);
  const porTr = new Map<string, { con: number; total: number }>();
  for (const g of guias) {
    const tr = nombreTransportadora(g.transportadora, g.pais);
    const prev = porTr.get(tr) ?? { con: 0, total: 0 };
    prev.total += 1;
    if (g.numero_guia && con.has(g.numero_guia)) prev.con += 1;
    porTr.set(tr, prev);
  }
  const porCiudad = new Map<string, number>();
  for (const n of novedades) porCiudad.set(n.ciudad || "ciudad sin dato", (porCiudad.get(n.ciudad || "ciudad sin dato") ?? 0) + 1);
  return {
    nota: "Guías con al menos una novedad, por transportadora.",
    transportadoras: [...porTr.entries()].map(([nombre, v]) => ({
      nombre,
      texto: v.total ? `${f1((v.con / v.total) * 100)} % · ${v.con} de ${v.total}` : "Pendiente de datos",
    })),
    ciudades: [...porCiudad.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([nombre, n]) => ({ nombre, texto: `${n} novedades` })),
  };
}

function porResueltas(novedades: Bolsa["novedades"]) {
  if (!novedades.length) return { nota: "Pendiente de datos.", transportadoras: [], ciudades: [] };
  const mapa = new Map<string, { ok: number; total: number }>();
  for (const n of novedades) {
    const tr = nombreTransportadora(n.transportadora, n.pais);
    const prev = mapa.get(tr) ?? { ok: 0, total: 0 };
    prev.total += 1;
    if (n.resultado === "solucionada" || n.resultado === "redireccionada") prev.ok += 1;
    mapa.set(tr, prev);
  }
  return {
    nota: "Novedades cerradas con resultado, por transportadora.",
    transportadoras: [...mapa.entries()].map(([nombre, v]) => ({ nombre, texto: `${f1((v.ok / v.total) * 100)} % · ${v.ok} de ${v.total}` })),
    ciudades: [],
  };
}

function porDias(entregas: EntregaVivo[], guias: GuiaVivo[]) {
  const filas = entregas.filter((e) => e.resultado === "entregado" && e.dias_entrega != null).map((e) => ({
    tr: nombreTransportadora(e.transportadora, e.pais),
    ciudad: e.ciudad || "ciudad sin dato",
    dias: e.dias_entrega as number,
  }));
  const usados = filas.length
    ? filas
    : guias.filter((g) => g.estado === "entregada").flatMap((g) => {
        const dias = diasEntre(g.fecha_creacion, g.fecha_estado_final);
        return dias == null ? [] : [{ tr: nombreTransportadora(g.transportadora, g.pais), ciudad: g.ciudad || "ciudad sin dato", dias }];
      });
  if (!usados.length) return { nota: "Pendiente de datos.", transportadoras: [], ciudades: [] };
  return {
    nota: "Promedio de días hasta la entrega.",
    transportadoras: promedio(usados, (f) => f.tr),
    ciudades: promedio(usados, (f) => f.ciudad).slice(0, 8),
  };
}

function promedio(filas: { tr: string; ciudad: string; dias: number }[], clave: (f: { tr: string; ciudad: string }) => string): FilaSala[] {
  const mapa = new Map<string, number[]>();
  for (const f of filas) {
    const k = clave(f);
    mapa.set(k, [...(mapa.get(k) ?? []), f.dias]);
  }
  return [...mapa.entries()].map(([nombre, xs]) => ({
    nombre,
    texto: `${f1(xs.reduce((a, b) => a + b, 0) / xs.length)} días`,
  }));
}

function porRecaudo(bolsa: Bolsa, pais: string) {
  const filas = bolsa.recaudos.filter((r) => (pais === "Todos" || r.pais === pais) && (r.estado === "pendiente" || r.estado === "vencido" || r.estado === "en_reclamo"));
  if (!filas.length) return { nota: "Pendiente de datos.", transportadoras: [], ciudades: [] };
  const mapa = new Map<string, { valor: number; moneda: string | null; n: number }>();
  for (const r of filas) {
    const tr = nombreTransportadora(r.transportadora, r.pais);
    const prev = mapa.get(tr) ?? { valor: 0, moneda: r.moneda, n: 0 };
    if (prev.moneda && r.moneda && prev.moneda !== r.moneda) continue;
    prev.valor += r.valor_recaudo ?? 0;
    prev.n += 1;
    mapa.set(tr, prev);
  }
  return {
    nota: "Recaudo que sigue pendiente, por transportadora.",
    transportadoras: [...mapa.entries()].map(([nombre, v]) => ({ nombre, texto: `${textoDinero(v.valor, v.moneda)} · ${v.n}` })),
    ciudades: [],
  };
}

function porFlete(guias: GuiaVivo[], entregas: EntregaVivo[]) {
  const dev = guias.filter((g) => g.estado === "devuelta" && g.flete != null);
  const base = dev.length
    ? dev.map((g) => ({ tr: nombreTransportadora(g.transportadora, g.pais), valor: g.flete as number, moneda: g.moneda }))
    : entregas.filter((e) => e.resultado === "devuelto" && e.flete_ida != null).map((e) => ({
        tr: nombreTransportadora(e.transportadora, e.pais),
        valor: e.flete_ida as number,
        moneda: e.moneda,
      }));
  if (!base.length) return { nota: "Pendiente de datos.", transportadoras: [], ciudades: [] };
  const mapa = new Map<string, { valor: number; moneda: string | null }>();
  for (const f of base) {
    const prev = mapa.get(f.tr) ?? { valor: 0, moneda: f.moneda };
    if (prev.moneda && f.moneda && prev.moneda !== f.moneda) continue;
    prev.valor += f.valor;
    mapa.set(f.tr, prev);
  }
  return {
    nota: "Flete de ida de las devoluciones, sin recargo.",
    transportadoras: [...mapa.entries()].map(([nombre, v]) => ({ nombre, texto: textoDinero(v.valor, v.moneda) })),
    ciudades: [],
  };
}

function contar(nombres: string[]): FilaSala[] {
  const mapa = new Map<string, number>();
  for (const n of nombres) mapa.set(n, (mapa.get(n) ?? 0) + 1);
  return [...mapa.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([nombre, n]) => ({ nombre, texto: `${n}` }));
}

export function etiquetaDia(iso: string): string {
  return fechaCorta(iso).replace(/ \d{4}$/, "");
}

export type SeriePlataforma = { fecha: string; mastershop: number; effi: number };

/** Pedidos recibidos por día, separados por plataforma (Mastershop y Effi), en los últimos `dias` días. */
export function pedidosPorPlataforma(bolsa: Bolsa | null, pais: string, dias = 30): SeriePlataforma[] | null {
  if (!bolsa) return null;
  const hoy = new Date();
  const serie: SeriePlataforma[] = [];
  const indice = new Map<string, SeriePlataforma>();
  for (let i = dias - 1; i >= 0; i--) {
    const d = new Date(hoy.getTime() - i * 864e5);
    const fecha = d.toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
    const fila = { fecha, mastershop: 0, effi: 0 };
    serie.push(fila);
    indice.set(fecha, fila);
  }
  for (const p of bolsa.pedidos) {
    if ((pais !== "Todos" && p.pais !== pais) || !p.fecha_pedido) continue;
    const fila = indice.get(p.fecha_pedido.slice(0, 10));
    if (!fila) continue;
    const plat = (p.plataforma || "").toLowerCase();
    if (plat === "mastershop") fila.mastershop += 1;
    else if (plat === "effi") fila.effi += 1;
  }
  return serie;
}
