"use client";

import { useCallback, useEffect, useState } from "react";
import type { Aviso } from "@/lib/avisos";

/** Lee los avisos y los vuelve a leer cada minuto. */
export function useAvisos() {
  const [avisos, setAvisos] = useState<Aviso[] | null>(null);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      const res = await fetch("/api/avisos", { cache: "no-store" });
      const cuerpo = (await res.json()) as { avisos?: Aviso[]; error?: string };
      if (!res.ok || !cuerpo.avisos) throw new Error(cuerpo.error);
      setAvisos(cuerpo.avisos);
      setError("");
    } catch (e) {
      setError((e instanceof Error && e.message) || "No se pudieron leer los avisos.");
    }
  }, []);

  useEffect(() => {
    void cargar();
    const id = window.setInterval(() => void cargar(), 60_000);
    return () => window.clearInterval(id);
  }, [cargar]);

  return { avisos, error, cargar };
}
