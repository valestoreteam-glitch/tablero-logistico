"use client";

import { useState } from "react";
import { Bandera } from "@/components/Bandera";
import { CostosPais } from "@/components/pais/costos-pais";
import { NovedadPais } from "@/components/pais/novedad-pais";
import { NOVEDADES_COMUNES } from "@/lib/novedades-comunes";
import { useTasaBCV } from "@/lib/tasa-bcv";

const TRANSPORTADORAS = ["Pídelo", "Punto", "Tealca", "ZOOM", "MRW"];
const COSTOS: [string, string][] = [
  ["Flete", "US$5,90 en ciudad y US$6,90 al interior"],
  ["Devolución", "US$6,90 por pedido devuelto"],
  ["Recaudo", "no cobra"],
  ["Tasa de pago", "la del BCV del día"],
  ["Retiro del dinero", "se pierde el 5 % al sacarlo. Por Binance paga en 72 horas"],
  ["Devolución para calcular", "38 %. Es el dato de una sola tienda: sirve de referencia, no es una regla"],
];
const num = (n: number) => n.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const leer = (t: string) => { const s = t.replace(/[^\d.,]/g, ""); return Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, "") : s) || 0; };
const CAMPO = { width: "100%", marginTop: 4, padding: "12px 14px", borderRadius: 14, border: "1px solid rgba(34,211,238,.45)", background: "rgba(2,8,23,.7)", fontSize: 18 } as const;

function TasaBCV() {
  const { tasa, estado, consultar } = useTasaBCV();
  const [usd, setUsd] = useState("30");
  const [bs, setBs] = useState("");
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>Tasa del BCV</h2>
      <p className="nota">Dropanas paga con esta tasa. Se consulta al abrir la página y cada hora.</p>
      <div aria-live="polite">
        {tasa && <p style={{ fontSize: 34, fontWeight: 800, margin: "10px 0 0", color: "#fbbf24" }}>1 US$ = Bs {num(tasa.valor)}</p>}
        {tasa && <p className="nota">Tasa del {tasa.fecha}.</p>}
        {estado === "consultando" && <p style={{ marginTop: 10 }}>Consultando la tasa de hoy…</p>}
        {estado === "fallo" && <p style={{ marginTop: 10, color: "#fb7185", fontWeight: 700 }}>{tasa ? "No se pudo actualizar: esta es la última que se leyó." : "No se pudo consultar la tasa. Mírela en bcv.org.ve o intente de nuevo."} <button className="boton" onClick={consultar}>Consultar de nuevo</button></p>}
      </div>
      {tasa && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 12, marginTop: 12 }}>
          <label>Precio en dólares
            <input inputMode="decimal" value={usd} onChange={(e) => setUsd(e.target.value)} style={CAMPO} />
            <b style={{ display: "block", marginTop: 6 }}>Bs {num(leer(usd) * tasa.valor)}</b>
          </label>
          <label>Precio en bolívares
            <input inputMode="decimal" value={bs} placeholder="Escriba el valor en bolívares" onChange={(e) => setBs(e.target.value)} style={CAMPO} />
            <b style={{ display: "block", marginTop: 6 }}>US$ {num(leer(bs) / tasa.valor)}</b>
          </label>
        </div>
      )}
    </div>
  );
}

/** Venezuela no tiene todavía base de cobertura: por eso no usa PaginaPais. */
export function Venezuela() {
  return (
    <main className="tablero">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · DROPANAS</div>
          <h1><Bandera pais="Venezuela" /> Venezuela</h1>
          <p className="ayuda">A domicilio: Pídelo y Punto. En oficina: Tealca, ZOOM y MRW. Moneda: dólares y bolívares (Bs).</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>
      <TasaBCV />
      <CostosPais titulo="Costos en Venezuela con Dropanas" costos={COSTOS} />
      <NovedadPais id="novedad-venezuela" ejemplo="Tealca: el cliente no ha pasado a retirar" transportadoras={TRANSPORTADORAS} diccionarios={[]} comunes={NOVEDADES_COMUNES} palabras={[["barrio [barrio], [ciudad]", "[urbanización o sector], [ciudad]"], ["con barrio y ciudad", "con urbanización o sector y ciudad"]]} />
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Cobertura</h2>
        <p>Falta la lista de ciudades con cobertura de Dropanas. Mientras llega, confirme cada destino en Dropanas antes de montar el pedido.</p>
      </div>
    </main>
  );
}
