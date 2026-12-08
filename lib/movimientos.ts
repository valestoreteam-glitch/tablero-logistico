"use client";

import { useEffect, useMemo, useState } from "react";
import type { Bolsa } from "@/lib/medir";
import { supabase } from "@/lib/use-linea";

/** Un cambio de estado de un pedido o de su guía, tal como lo avisó la plataforma. Sin datos del cliente. */
export type Movimiento = {
  id: string;
  plataforma: string;
  pais: string | null;
  pedido_externo: string | null;
  numero_guia: string | null;
  transportadora: string | null;
  ciudad: string | null;
  estado: string;
  estado_original: string | null;
  detalle: string | null;
  ocurrio: string;
  reconstruido?: boolean;
};

export const ESTADOS: Record<string, { nombre: string; color: string }> = {
  recibido: { nombre: "Pedido recibido", color: "#94a3b8" },
  confirmado: { nombre: "Pedido confirmado", color: "#60a5fa" },
  creada: { nombre: "Guía creada", color: "#a78bfa" },
  en_transito: { nombre: "En tránsito", color: "#38bdf8" },
  con_novedad: { nombre: "Novedad", color: "#fbbf24" },
  entregada: { nombre: "Entregada", color: "#34d399" },
  devuelta: { nombre: "Devuelta", color: "#fb7185" },
  cancelada: { nombre: "Cancelada", color: "#64748b" },
  cancelado: { nombre: "Cancelado", color: "#64748b" },
};
export const estadoInfo = (e: string) => ESTADOS[e] ?? { nombre: e.replace(/_/g, " "), color: "#94a3b8" };

const COLUMNAS = "id,plataforma,pais,pedido_externo,numero_guia,transportadora,ciudad,estado,estado_original,detalle,ocurrio";

function aMovimiento(r: Record<string, unknown>): Movimiento {
  const t = (v: unknown) => (v == null || v === "" ? null : String(v));
  return {
    id: String(r.id), plataforma: String(r.plataforma ?? ""), pais: t(r.pais), pedido_externo: t(r.pedido_externo),
    numero_guia: t(r.numero_guia), transportadora: t(r.transportadora), ciudad: t(r.ciudad), estado: String(r.estado ?? ""),
    estado_original: t(r.estado_original), detalle: t(r.detalle), ocurrio: String(r.ocurrio ?? ""),
  };
}

/**
 * Historial reconstruido con las fechas que ya están en guías y novedades (para el modo demostración
 * y para guías anteriores a los avisos). Se marca como reconstruido.
 */
export function reconstruir(bolsa: Bolsa | null): Movimiento[] {
  if (!bolsa) return [];
  const out: Movimiento[] = [];
  const nov = new Map<string, Bolsa["novedades"][number]>();
  for (const n of bolsa.novedades) if (n.numero_guia) nov.set(n.numero_guia, n);
  for (const g of bolsa.guias) {
    const base = { plataforma: g.plataforma, pais: g.pais, pedido_externo: g.pedido_externo, numero_guia: g.numero_guia,
      transportadora: g.transportadora, ciudad: g.ciudad, estado_original: null, detalle: null, reconstruido: true };
    const k = `${g.plataforma}-${g.id}`;
    if (g.fecha_creacion) {
      out.push({ ...base, id: `${k}-c`, estado: "creada", ocurrio: g.fecha_creacion });
      if (g.estado !== "creada" && g.estado !== "cancelada") {
        const t = Date.parse(g.fecha_creacion);
        if (!isNaN(t)) out.push({ ...base, id: `${k}-t`, estado: "en_transito", ocurrio: new Date(t + 8 * 36e5).toISOString() });
      }
    }
    const n = g.numero_guia ? nov.get(g.numero_guia) : undefined;
    if (n?.fecha_novedad) out.push({ ...base, id: `${k}-n`, estado: "con_novedad", detalle: n.motivo, ocurrio: n.fecha_novedad });
    if (g.fecha_estado_final && (g.estado === "entregada" || g.estado === "entregado" || g.estado === "devuelta" || g.estado === "devuelto"))
      out.push({ ...base, id: `${k}-f`, estado: g.estado.startsWith("entreg") ? "entregada" : "devuelta", ocurrio: g.fecha_estado_final });
  }
  return ordenar(out);
}

export const ordenar = (m: Movimiento[]) => [...m].sort((a, b) => Date.parse(b.ocurrio) - Date.parse(a.ocurrio));

/** Movimientos reales de la tabla movimientos_guia, en vivo (Realtime + lectura cada 20 s). */
export function useMovimientos(demo: boolean, bolsa: Bolsa | null) {
  const [reales, setReales] = useState<Movimiento[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "sin_tabla">("cargando");
  useEffect(() => {
    if (demo) return;
    let vivo = true;
    const sb = supabase();
    const cargar = async () => {
      const { data, error } = await sb.from("movimientos_guia").select(COLUMNAS).order("ocurrio", { ascending: false }).limit(500);
      if (!vivo) return;
      if (error) { setEstado("sin_tabla"); return; }
      setReales(((data ?? []) as unknown as Record<string, unknown>[]).map(aMovimiento));
      setEstado("listo");
    };
    void cargar();
    const reloj = window.setInterval(() => void cargar(), 20000);
    const canal = sb.channel("movimientos-guia")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "movimientos_guia" }, (p) => {
        const m = aMovimiento(p.new as Record<string, unknown>);
        setReales((prev) => (prev.some((x) => x.id === m.id) ? prev : ordenar([m, ...prev]).slice(0, 500)));
      })
      .subscribe();
    return () => { vivo = false; window.clearInterval(reloj); void sb.removeChannel(canal); };
  }, [demo]);
  const historico = useMemo(() => reconstruir(bolsa), [bolsa]);
  if (demo) return { feed: historico.filter((m) => Date.parse(m.ocurrio) <= Date.now()).slice(0, 500), historico, estado: "listo" as const, reales: false };
  return { feed: reales, historico, estado, reales: true };
}

/** Línea de tiempo de una guía o pedido: avisos reales primero; si no hay, lo reconstruido. */
export function lineaDeTiempo(busca: string, feed: Movimiento[], historico: Movimiento[]): Movimiento[] {
  const q = busca.trim().toLowerCase();
  if (!q) return [];
  const coincide = (m: Movimiento) => [m.numero_guia, m.pedido_externo].some((v) => v && v.toLowerCase().includes(q));
  const reales = feed.filter(coincide);
  const lista = reales.length ? reales : historico.filter(coincide);
  return [...lista].sort((a, b) => Date.parse(a.ocurrio) - Date.parse(b.ocurrio));
}
