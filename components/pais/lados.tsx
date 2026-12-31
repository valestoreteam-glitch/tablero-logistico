"use client";

import { useState } from "react";

const NOMBRES = { mastershop: "Mastershop", effi: "Effi", dropi: "Dropi", drop: "Drop" };
export type Plataforma = keyof typeof NOMBRES;

/** Lado abierto en un país donde se trabaja con varias plataformas. Queda en la dirección de la página: ?con=effi. */
export function useLado<T extends Plataforma>(lados: readonly T[], inicial?: string): [T, (x: T) => void] {
  const [lado, setLado] = useState<T>(lados.find((x) => x === inicial) ?? lados[0]);
  return [lado, (x) => { setLado(x); window.history.replaceState(null, "", `?con=${x}`); }];
}

/** Botones para escoger la plataforma con la que se trabaja. */
export function Lados<T extends Plataforma>({ lados, lado, elegir }: { lados: readonly T[]; lado: T; elegir: (x: T) => void }) {
  return (
    <div role="group" aria-label="Plataforma con la que trabaja" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 12, marginTop: 12 }}>
      {lados.map((x) => (
        <button key={x} className="caja" aria-pressed={lado === x} onClick={() => elegir(x)} style={{ display: "flex", alignItems: "center", gap: 12, borderWidth: 2, borderColor: lado === x ? "#22d3ee" : undefined, background: lado === x ? "linear-gradient(135deg, #0891b2, #4f46e5 55%, #db2777)" : undefined }}>
          <span style={{ background: "#fff", borderRadius: 10, padding: "6px 10px", display: "inline-flex" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/logo/${x}`} alt="" style={{ height: 26, maxWidth: 90, objectFit: "contain" }} />
          </span>
          <b style={{ fontSize: 17 }}>Trabajo con {NOMBRES[x]}</b>
        </button>
      ))}
    </div>
  );
}
