"use client";

import { useState } from "react";
import { Bandera } from "@/components/Bandera";
import { DropiColombia } from "@/components/colombia/DropiColombia";
import { EffiColombia, TR_EFFI } from "@/components/colombia/EffiColombia";
import { MastershopColombia, TR_MASTERSHOP } from "@/components/colombia/MastershopColombia";
import { COLUMNAS_CO } from "@/lib/colombia";

const LADOS = [
  { id: "mastershop", nombre: "Mastershop", transportadoras: TR_MASTERSHOP, Lado: MastershopColombia },
  { id: "effi", nombre: "Effi", transportadoras: TR_EFFI, Lado: EffiColombia },
  { id: "dropi", nombre: "Dropi", transportadoras: COLUMNAS_CO, Lado: DropiColombia },
] as const;

/** Cada plataforma va completa en su lado, con sus propios costos y procesos. */
export function Colombia({ inicial }: { inicial?: string }) {
  const [id, setId] = useState<string>(inicial ?? "mastershop");
  const actual = LADOS.find((x) => x.id === id) ?? LADOS[0];
  const elegir = (x: string) => { setId(x); window.history.replaceState(null, "", `?con=${x}`); };
  return (
    <main className="tablero">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · {actual.nombre.toUpperCase()}</div>
          <h1><Bandera pais="Colombia" /> Colombia</h1>
          <p className="ayuda">{actual.transportadoras.join(", ")}. Moneda: pesos colombianos (COP).</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>
      <div role="group" aria-label="Plataforma con la que trabaja" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 12, margin: "12px 0" }}>
        {LADOS.map((x) => (
          <button key={x.id} className="caja" aria-pressed={x === actual} onClick={() => elegir(x.id)} style={{ display: "flex", alignItems: "center", gap: 12, borderWidth: 2, borderColor: x === actual ? "#22d3ee" : undefined, background: x === actual ? "linear-gradient(135deg, #0891b2, #4f46e5 55%, #db2777)" : undefined }}>
            <span style={{ background: "#fff", borderRadius: 10, padding: "6px 10px", display: "inline-flex" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/logo/${x.id}`} alt="" style={{ height: 26, maxWidth: 90, objectFit: "contain" }} />
            </span>
            <b style={{ fontSize: 17 }}>Trabajo con {x.nombre}</b>
          </button>
        ))}
      </div>
      <actual.Lado key={actual.id} />
    </main>
  );
}
