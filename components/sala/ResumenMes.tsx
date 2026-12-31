"use client";

import { useMemo, useState } from "react";
import type { Bolsa } from "@/lib/medir";
import { plataformasDe } from "@/lib/plataformas-pais";
import { mesActual, moverMes, nombreMes, resumenMes } from "@/lib/resumen-mes";
import { Comparacion, SelectorMes } from "@/components/sala/Comparacion";

/** Cierre del mes con las guías de la base: despachadas, entregadas y devueltas por plataforma. */
export function ResumenMes({ bolsa, pais }: { bolsa: Bolsa | null; pais: string | null }) {
  const [mes, setMes] = useState(mesActual);
  const filas = useMemo(() => resumenMes(bolsa, pais, mes), [bolsa, pais, mes]);
  const varias = plataformasDe(pais).length > 1;
  return (
    <section className="vidrio h-mov">
      <div className="h-mov-cab">
        <h2>{varias ? "Resumen del mes por plataforma" : "Resumen del mes"} · {pais ?? "Todos los países"}</h2>
        <SelectorMes mes={mes} texto={nombreMes(mes)} onCambio={(n) => setMes(moverMes(mes, n))} tope={mes >= mesActual()} />
      </div>
      {filas
        ? <Comparacion filas={filas} pais={pais} mes={mes} vacio={`Todavía no hay guías despachadas en ${nombreMes(mes)}. Apenas entre la primera, el resumen se arma solo.`} />
        : <p className="cm-vacio">Sin conexión con la base. El resumen vuelve solo cuando se conecte.</p>}
    </section>
  );
}
