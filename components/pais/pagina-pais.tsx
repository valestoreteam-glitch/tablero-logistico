"use client";

import type { ReactNode } from "react";
import { Bandera } from "@/components/Bandera";
import { PanelEffi } from "@/components/effi/PanelEffi";
import { CoberturaPais } from "@/components/pais/cobertura-pais";
import { CostosPais } from "@/components/pais/costos-pais";
import { Falta } from "@/components/pais/falta";
import type { Plataforma } from "@/components/pais/lados";
import { DireccionPais, type Respuesta } from "@/components/pais/direccion-pais";
import { EffiPais } from "@/components/pais/effi-pais";
import { PropuestaLogistica } from "@/components/propuesta/PropuestaLogistica";
import { NovedadPais } from "@/components/pais/novedad-pais";
import type { DatosCob, LugarCob } from "@/lib/cobertura-lugares";
import type { PaisEffi } from "@/lib/effi-avisos";
import type { LecturaLugar } from "@/lib/leer-direccion";
import type { Diccionario } from "@/lib/novedad-tipos";
import { NOVEDADES_COMUNES } from "@/lib/novedades-comunes";

export type ConfigPais = {
  id: string;
  nombre: string;
  /** Botones para cambiar de plataforma, debajo del encabezado. */
  pestanas?: ReactNode;
  /** Lado que se está viendo: solo sale lo de esa plataforma. */
  con?: Plataforma;
  /** Lo que todavía no se tiene de esa plataforma y cómo se consigue. */
  falta?: [string, string][];
  plataforma: string;
  moneda: string;
  /** Costos iguales para todo el país: nombre y valor. */
  costos?: [string, string][];
  /** Con qué plataforma son esos costos, si no aplican a todas. */
  costosCon?: string;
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
  /** Diccionarios propios de sus transportadoras; las que no tienen usan la regla común. */
  diccionarios?: Diccionario[];
  /** País en la página de Effi, si Effi opera allí. */
  effi?: PaisEffi;
};

/** Página de un país con cobertura por lugar. Cada país va en la suya, independiente de los demás. */
export function PaginaPais({ c }: { c: ConfigPais }) {
  const conEffi = !c.con || c.con === "effi";
  return (
    <main className="tablero">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · {c.plataforma.toUpperCase()}</div>
          <h1><Bandera pais={c.nombre} /> {c.nombre}</h1>
          <p className="ayuda">{c.transportadoras.join(", ")}. Moneda: {c.moneda}.</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>
      {c.pestanas}
      <div style={{ marginTop: 12 }}>
        <DireccionPais id={`direccion-${c.id}`} lugarTxt={c.lugar[0]} division={c.division} ejemplo={c.ejemploDireccion} leer={c.leer} responder={c.responder} sector={c.sector} numeroTxt={c.numeroTxt} sinTxt={c.sinTxt} />
      </div>
      <PropuestaLogistica key={c.con} pais={c.id} solo={c.con} />
      {conEffi && c.effi && <PanelEffi pais={c.effi} />}
      <NovedadPais id={`novedad-${c.id}`} ejemplo={c.ejemploNovedad} transportadoras={c.transportadoras} diccionarios={c.diccionarios ?? []} comunes={NOVEDADES_COMUNES} palabras={c.palabras} />
      {c.costos && <CostosPais titulo={`Costos en ${c.nombre}${c.costosCon ? ` con ${c.costosCon}` : ""}`} costos={c.costos} />}
      {conEffi && <EffiPais pais={c.nombre} />}
      <CoberturaPais datos={c.datos} pais={c.nombre} uno={c.lugar[0]} varios={c.lugar[1]} division={c.division} />
      {c.falta && <Falta con={c.plataforma} datos={c.falta} />}
    </main>
  );
}
