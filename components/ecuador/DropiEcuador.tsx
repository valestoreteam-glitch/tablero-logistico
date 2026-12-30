"use client";

import type { ReactNode } from "react";
import { Bandera } from "@/components/Bandera";
import { SemaforoEcuador } from "@/components/ecuador/semaforo-ecuador";
import { CoberturaPais } from "@/components/pais/cobertura-pais";
import { CostosPais } from "@/components/pais/costos-pais";
import { DireccionPais } from "@/components/pais/direccion-pais";
import { NovedadPais } from "@/components/pais/novedad-pais";
import { DICCIONARIOS_EC_DROPI } from "@/lib/diccionarios-ecuador-dropi";
import { CONDICIONES_EC_DROPI, COSTOS_EC_DROPI, DATOS_EC_DROPI, ENLACES_EC_DROPI, GUIAS_EC_DROPI, IGUAL_EC_DROPI, leerDireccionECDropi, NOTA_RETIROS_EC_DROPI, PROHIBIDOS_EC_DROPI, RECLAMOS_EC_DROPI, responderECDropi, RETIROS_EC_DROPI, TR_EC_DROPI } from "@/lib/ecuador-dropi";
import { NOVEDADES_COMUNES } from "@/lib/novedades-comunes";

type Textos = { ejemploDireccion: string; sector?: { re: RegExp; txt: string }; numeroTxt?: string; palabras: [string, string][] };
const Enlaces = ({ v }: { v: [string, string][] }) => <div className="fila-controles">{v.map(([t, u]) => <a key={u} className="chip" href={u} target="_blank" rel="noreferrer">{t}</a>)}</div>;

/** Ecuador trabajando con Dropi: todo lo logístico que usa un dropshipper, con sus propios costos y pasos. */
export function DropiEcuador({ pestanas, textos }: { pestanas: ReactNode; textos: Textos }) {
  const r = RECLAMOS_EC_DROPI;
  return (
    <main className="tablero">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · DROPI</div>
          <h1><Bandera pais="Ecuador" /> Ecuador</h1>
          <p className="ayuda">{DATOS_EC_DROPI.lugares.length} ciudades y parroquias con {TR_EC_DROPI.join(", ")}. Moneda: dólares.</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>
      {pestanas}
      <div style={{ marginTop: 12 }}>
        <DireccionPais id="direccion-ecuador-dropi" lugarTxt="ciudad" division="provincia" ejemplo={textos.ejemploDireccion} leer={leerDireccionECDropi} responder={responderECDropi} sector={textos.sector} numeroTxt={textos.numeroTxt} />
      </div>
      <NovedadPais id="novedad-ecuador-dropi" ejemplo="Servientrega: titular se negó a recibir" transportadoras={TR_EC_DROPI} diccionarios={DICCIONARIOS_EC_DROPI} comunes={NOVEDADES_COMUNES} palabras={textos.palabras} />
      <div className="rejilla-2">
        <CostosPais titulo="Costos del envío con Dropi" costos={COSTOS_EC_DROPI} />
        <div className="panel" style={{ marginTop: 12 }}>
          <h2>Retirar el dinero de Dropi</h2>
          {RETIROS_EC_DROPI.map(([n, v]) => <div key={n} style={{ marginTop: 4 }}><b>{n}:</b> {v}</div>)}
          <p className="nota" style={{ marginTop: 8 }}>{NOTA_RETIROS_EC_DROPI}</p>
        </div>
      </div>
      <SemaforoEcuador />
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Condiciones de cada transportadora</h2>
        <p className="nota">{IGUAL_EC_DROPI.join(" ")}</p>
        <div className="rejilla" style={{ marginTop: 10 }}>
          {TR_EC_DROPI.map((t) => (
            <div key={t} className="caja" style={{ cursor: "default" }}>
              <div style={{ fontWeight: 800, fontSize: 17 }}>{t}</div>
              <ul style={{ paddingLeft: 18, margin: "8px 0 0", display: "grid", gap: 4, fontSize: 13 }}>{CONDICIONES_EC_DROPI[t].map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
        <details style={{ marginTop: 10 }}><summary style={{ cursor: "pointer", fontWeight: 700 }}>Qué no se puede enviar</summary>{PROHIBIDOS_EC_DROPI.map(([a, b]) => <p key={a} style={{ margin: "6px 0", fontSize: 13 }}><b>{a}:</b> {b}</p>)}</details>
      </div>
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Cómo se hace en Dropi</h2>
        <div className="rejilla-2" style={{ marginTop: 10 }}>
          {GUIAS_EC_DROPI.map((g) => (
            <div key={g.titulo} className="caja" style={{ cursor: "default" }}>
              <div style={{ fontWeight: 800, fontSize: 17 }}>{g.titulo}</div>
              <div className="nota">{g.resumen}</div>
              <ol style={{ listStyle: "decimal", paddingLeft: 20, margin: "8px 0", display: "grid", gap: 4, fontSize: 14 }}>{g.pasos.map((x) => <li key={x}>{x}</li>)}</ol>
              {g.ojo.map((x) => <div key={x} className="nota">{x}</div>)}
              {g.enlaces.length > 0 && <Enlaces v={g.enlaces} />}
            </div>
          ))}
        </div>
      </div>
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Reclamos e indemnizaciones</h2>
        <p className="nota">{r.resumen}</p>
        <div className="rejilla" style={{ marginTop: 10 }}>{r.casos.map(([a, b]) => <div key={a} className="caja" style={{ cursor: "default" }}><div style={{ fontWeight: 800 }}>{a}</div><div style={{ fontSize: 13, marginTop: 6 }}>{b}</div></div>)}</div>
        <p className="nota" style={{ marginTop: 8 }}>{r.ojo.join(" ")}</p>
        <Enlaces v={[r.enlace, ...ENLACES_EC_DROPI]} />
      </div>
      <CoberturaPais datos={DATOS_EC_DROPI} pais="Ecuador con Dropi" uno="ciudad" varios="ciudades y parroquias" division="provincia" />
    </main>
  );
}
