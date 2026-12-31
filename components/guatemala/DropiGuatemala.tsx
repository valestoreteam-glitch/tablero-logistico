import type { ReactNode } from "react";
import { Bandera } from "@/components/Bandera";
import { Falta } from "@/components/pais/falta";

const FALTA: [string, string][] = [
  ["Con qué transportadoras trabaja y a qué municipios llegan", "en la carpeta de Drive que Dropi comparte de Guatemala, como la que ya usamos de Ecuador"],
  ["Flete, recaudo y cobro de un pedido devuelto", "con el cotizador y la tabla de tarifas de Dropi Guatemala"],
  ["Retiro del dinero: costo y tiempo", "con una captura de la pantalla de retiros de Dropi Guatemala"],
  ["Novedades y reclamos: plazos y pasos", "en la misma carpeta de Drive"],
];

/** Guatemala con Dropi: todavía sin datos de Dropi. */
export function DropiGuatemala({ pestanas }: { pestanas: ReactNode }) {
  return (
    <main className="tablero">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · DROPI</div>
          <h1><Bandera pais="Guatemala" /> Guatemala</h1>
          <p className="ayuda">Moneda: quetzales (Q).</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>
      {pestanas}
      <div className="panel" style={{ marginTop: 12 }}><h2>Este lado se está armando</h2><p style={{ marginTop: 6 }}>Aquí va a salir todo lo de Dropi en Guatemala. Todavía no tenemos sus datos, así que no mostramos coberturas ni costos.</p></div>
      <Falta con="Dropi en Guatemala" datos={FALTA} />
    </main>
  );
}
