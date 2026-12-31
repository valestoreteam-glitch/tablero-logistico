"use client";

import { Bandera } from "@/components/Bandera";
import { DropiColombia } from "@/components/colombia/DropiColombia";
import { EffiColombia, TR_EFFI } from "@/components/colombia/EffiColombia";
import { MastershopColombia, TR_MASTERSHOP } from "@/components/colombia/MastershopColombia";
import { Lados, useLado } from "@/components/pais/lados";
import { COLUMNAS_CO } from "@/lib/colombia";

const LADOS = ["mastershop", "effi", "dropi"] as const;
const DATOS = {
  mastershop: { nombre: "Mastershop", transportadoras: TR_MASTERSHOP, Lado: MastershopColombia },
  effi: { nombre: "Effi", transportadoras: TR_EFFI, Lado: EffiColombia },
  dropi: { nombre: "Dropi", transportadoras: COLUMNAS_CO, Lado: DropiColombia },
};

/** Cada plataforma va completa en su lado, con sus propios costos y procesos. */
export function Colombia({ inicial }: { inicial?: string }) {
  const [lado, elegir] = useLado(LADOS, inicial);
  const actual = DATOS[lado];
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
      <Lados lados={LADOS} lado={lado} elegir={elegir} />
      <div style={{ marginTop: 12 }}><actual.Lado key={lado} /></div>
    </main>
  );
}
