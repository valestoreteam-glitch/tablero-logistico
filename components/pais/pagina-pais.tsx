"use client";

import { CoberturaPais } from "@/components/pais/cobertura-pais";
import { DireccionPais, type Respuesta } from "@/components/pais/direccion-pais";
import { NovedadPais } from "@/components/pais/novedad-pais";
import type { DatosCob, LugarCob } from "@/lib/cobertura-lugares";
import type { LecturaLugar } from "@/lib/leer-direccion";
import { NOVEDADES_COMUNES } from "@/lib/novedades-comunes";

export type ConfigPais = {
  id: string;
  nombre: string;
  bandera: string;
  plataforma: string;
  moneda: string;
  /** Costos iguales para todo el país: nombre y valor. */
  costos?: [string, string][];
  /** Las que escriben novedades; casi siempre las mismas de la cobertura. */
  transportadoras: string[];
  datos: DatosCob;
  leer: (texto: string) => LecturaLugar<LugarCob>;
  responder: (lugar: LugarCob, texto: string) => Respuesta;
  /** Lugar que decide la cobertura, en singular y plural, y su división mayor. */
  lugar: [string, string];
  division: string;
  ejemploDireccion: string;
  ejemploNovedad: string;
  sector?: { re: RegExp; txt: string };
  numeroTxt?: string;
  sinTxt?: string;
  palabras: [string, string][];
};

/** Página de un país con cobertura por lugar. Cada país va en la suya, independiente de los demás. */
export function PaginaPais({ c }: { c: ConfigPais }) {
  return (
    <main className="tablero">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · {c.plataforma.toUpperCase()}</div>
          <h1>{c.bandera} {c.nombre}</h1>
          <p className="ayuda">{c.transportadoras.join(", ")}. Moneda: {c.moneda}.</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>
      <div style={{ marginTop: 12 }}>
        <DireccionPais id={`direccion-${c.id}`} lugarTxt={c.lugar[0]} division={c.division} ejemplo={c.ejemploDireccion} leer={c.leer} responder={c.responder} sector={c.sector} numeroTxt={c.numeroTxt} sinTxt={c.sinTxt} />
      </div>
      <NovedadPais id={`novedad-${c.id}`} ejemplo={c.ejemploNovedad} transportadoras={c.transportadoras} diccionarios={[]} comunes={NOVEDADES_COMUNES} palabras={c.palabras} />
      {c.costos && (
        <div className="panel" style={{ marginTop: 12 }}>
          <h2>Costos en {c.nombre}</h2>
          {c.costos.map(([n, v]) => <div key={n} style={{ marginTop: 4 }}><b>{n}:</b> {v}</div>)}
        </div>
      )}
      <CoberturaPais datos={c.datos} pais={c.nombre} uno={c.lugar[0]} varios={c.lugar[1]} division={c.division} />
    </main>
  );
}
