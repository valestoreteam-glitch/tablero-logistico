"use client";

import { useCallback, useEffect, useState } from "react";

export type Tasa = { valor: number; fecha: string };
const HORA = 3600e3;
const FECHA = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "America/Caracas" });

/** Tasa oficial del BCV, consultada al abrir la página y cada hora. Si falla, no se inventa: queda la última leída, con su fecha, o ninguna. */
export function useTasaBCV() {
  const [tasa, setTasa] = useState<Tasa | null>(null);
  const [estado, setEstado] = useState<"consultando" | "lista" | "fallo">("consultando");
  const consultar = useCallback(async () => {
    try {
      const r = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", { cache: "no-store", signal: AbortSignal.timeout(12000) });
      if (!r.ok) throw new Error();
      const d = await r.json(), valor = Number(d.promedio), dia = new Date(d.fechaActualizacion);
      if (!(valor > 0) || Number.isNaN(dia.getTime())) throw new Error();
      setTasa({ valor, fecha: FECHA.format(dia) });
      setEstado("lista");
    } catch { setEstado("fallo"); }
  }, []);
  useEffect(() => {
    const id = window.setTimeout(consultar, 0), cada = window.setInterval(consultar, HORA);
    return () => { window.clearTimeout(id); window.clearInterval(cada); };
  }, [consultar]);
  return { tasa, estado, consultar };
}
