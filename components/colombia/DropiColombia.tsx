"use client";

import { ANTICIPO, BARRIO, Ciudades, EJEMPLO_CO, leerBaseCO, oficinasDe, pagoDe } from "@/components/colombia/comun";
import { CostosPais } from "@/components/pais/costos-pais";
import { DireccionPais, type Respuesta } from "@/components/pais/direccion-pais";
import { Falta } from "@/components/pais/falta";
import { NovedadPais } from "@/components/pais/novedad-pais";
import { CIUDADES_CO, COLUMNAS_CO, type CiudadCO } from "@/lib/colombia";
import { DICCIONARIOS_CO } from "@/lib/diccionarios-co";
import { f1 } from "@/lib/formato";
import { NOVEDADES_COMUNES } from "@/lib/novedades-comunes";
import { colorDeTasa } from "@/lib/paises";

const COSTOS: [string, string][] = [["Recaudo", "4 %"], ["Retiro del dinero", "cerca de $4.400 por retiro"], ["Flete y devuelto", "todavía sin dato"]];
const CARPETA = "está en la carpeta de Drive que Dropi comparte de Colombia, como la que ya usamos de Ecuador";
const FALTA: [string, string][] = [
  ["Flete por transportadora y ciudad", "del historial de su cuenta de Dropi o con el cotizador. Solo tenemos una guía suya: Interrapidísimo, $23.585, febrero de 2026"],
  ["Cuánto cobra un pedido devuelto", "del historial de su cuenta de Dropi o de su tabla de tarifas"],
  ["Cuánto tarda el retiro", "se ve en la pantalla de retiros de Dropi Colombia"],
  ["Semáforo de ciudades al día", `el que tenemos es de marzo de 2024; el nuevo ${CARPETA}`],
  ["Cobertura, días de entrega y condiciones de cada transportadora", CARPETA],
  ["Reclamos e indemnizaciones: plazos y pasos", CARPETA],
];

function responder(c: CiudadCO): Respuesta {
  const con = COLUMNAS_CO.map((nombre, i) => ({ nombre, v: c.dev[i] })).filter((x): x is { nombre: string; v: number } => x.v !== null).sort((a, b) => a.v - b.v);
  const sin = COLUMNAS_CO.filter((_, i) => c.dev[i] === null), oficinas = oficinasDe(c, COLUMNAS_CO);
  return {
    hay: true, avisos: [pagoDe(c)],
    tarjetas: con.map((x, i) => ({ nombre: x.nombre, color: colorDeTasa(x.v), titular: `${f1(x.v)} % de devolución`, lineas: i === 0 && con.length > 1 ? ["La que menos devuelve en esta ciudad"] : [] })),
    nota: `${con.length ? "Semáforo de Dropi de marzo de 2024." : "La ciudad está en el semáforo de Dropi, pero sin % de devolución."}${con.length && sin.length ? ` Sin dato aquí: ${sin.join(", ")}.` : ""} Confirme en Dropi que la transportadora siga activa en la ciudad.${oficinas.length ? ANTICIPO : ""}`,
    oficinas,
  };
}

/** Colombia con Dropi: el semáforo de Dropi y lo que falta para completarlo. */
export function DropiColombia() {
  return (
    <>
      <DireccionPais id="direccion-colombia-dropi" lugarTxt="ciudad" ejemplo={EJEMPLO_CO} leer={leerBaseCO} responder={responder} sector={BARRIO} sinTxt="Si está bien escrita y no aparece, no está en el semáforo de Dropi: confirme en Dropi antes de despachar." />
      <NovedadPais id="novedad-colombia-dropi" ejemplo="Coordinadora: cliente no se encuentra, no cancela el recaudo" transportadoras={COLUMNAS_CO} diccionarios={DICCIONARIOS_CO} comunes={NOVEDADES_COMUNES} />
      <CostosPais titulo="Costos con Dropi" costos={COSTOS} />
      <Falta con="Dropi" datos={FALTA} />
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Beneficio de Unmerco si vende por Dropi</h2>
        <p style={{ marginTop: 6 }}>Para tiendas de más de 1.000 guías al mes: <b>$1.500 por cada guía entregada</b> y <b>$500 más</b> si el producto está fuera de los 5 más vendidos de su catálogo.</p>
        <p className="nota" style={{ marginTop: 6 }}>Fuente: «Estrategia VIP Dropi Colombia», de Unmerco. Confirme con ellos que siga vigente.</p>
      </div>
      <Ciudades titulo="Semáforo de ciudades de Dropi" nota={`${CIUDADES_CO.length.toLocaleString("es-CO")} ciudades, por % de devolución. Archivo de Dropi de marzo de 2024.`} lista={CIUDADES_CO} filtros={COLUMNAS_CO}
        grupos={[{ k: "verde", n: "Menos de 24 % de devolución" }, { k: "amarillo", n: "De 24 % a menos de 29 %" }, { k: "rojo", n: "29 % o más" }, { k: "pendiente", n: "Sin dato" }]}
        ver={(c, t) => { const i = COLUMNAS_CO.indexOf(t), v = i < 0 ? c.tasa : c.dev[i]; return { color: colorDeTasa(v), texto: v === null ? "sin dato" : `${f1(v)} %` }; }}
        detalle={(c) => [pagoDe(c).texto, ...COLUMNAS_CO.map((t, k) => `${t}: ${c.dev[k] === null ? "sin dato" : `${f1(c.dev[k] ?? 0)} %`}`)]} />
    </>
  );
}
