"use client";

import Link from "next/link";
import { vigente } from "@/lib/avisos";
import { PAISES } from "@/lib/paises";
import { useAvisos } from "@/components/avisos/usar-avisos";

/** Franja de la sala de control: los últimos avisos vigentes y la entrada a la sección. */
export function FranjaAvisos() {
  const { avisos, error } = useAvisos();
  const activos = (avisos ?? []).filter((a) => vigente(a));
  return (
    <Link href="/avisos" className="vidrio av-franja">
      <b>⚠️ Avisos{activos.length ? ` (${activos.length})` : ""}</b>
      <span>
        {activos.length
          ? activos.slice(0, 3).map((a) => `${PAISES.find((p) => p.nombre === a.pais)?.bandera ?? ""} ${a.titulo}`).join("  ·  ")
          : avisos ? "No hay avisos vigentes." : error ? "Vías, clima y feriados por país." : "Cargando…"}
      </span>
      <em>Ver y agregar</em>
    </Link>
  );
}
