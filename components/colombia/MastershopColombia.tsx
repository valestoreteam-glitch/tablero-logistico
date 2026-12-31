"use client";

import { ANTICIPO, BARRIO, Ciudades, EJEMPLO_CO, leerBaseCO, oficinasDe, pagoDe, titulo } from "@/components/colombia/comun";
import { CostosPais } from "@/components/pais/costos-pais";
import { DireccionPais, type Respuesta } from "@/components/pais/direccion-pais";
import { Falta } from "@/components/pais/falta";
import { NovedadPais } from "@/components/pais/novedad-pais";
import { BODEGAS_CO, bodegasDe, CIUDADES_CO, type CiudadCO } from "@/lib/colombia";
import { DICCIONARIOS_CO } from "@/lib/diccionarios-co";
import { limpio } from "@/lib/leer-direccion";
import { NOVEDADES_COMUNES } from "@/lib/novedades-comunes";
import { textoRuteo } from "@/lib/paises";

export const TR_MASTERSHOP = ["Swayp", "Envía", "Interrapidísimo"];

const COSTOS: [string, string][] = [
  ["Flete", "el normal de cada envío (flete de ida)"],
  ["Devolución", "no tiene cobro extra: solo se paga el flete de ida"],
  ["Recaudo", "4 %, lo cobra la transportadora. Mastershop no cobra"],
  ["Retiro", "llega entre 20 minutos y 1 hora después de solicitarlo, si la cuenta es de Bancolombia"],
];
// Hoja «VALESTORE - Seguimiento Pedidos», columna Envío, pedidos de Mastershop.
const FLETES: [string, string][] = [
  ["Swayp", "$15.700 o $17.700, según el pedido. San Andrés, $18.700"],
  ["Envía", "de $19.500 a $20.704"],
  ["Interrapidísimo", "en Antioquia, de $16.126 a $18.378. En los demás departamentos, de $18.845 a $23.008"],
];
const FALTA: [string, string][] = [
  ["Tarifa oficial del flete por transportadora, peso y ciudad", "con el cotizador de Mastershop, o pidiéndole la tabla a su asesor. Mientras tanto se muestran los fletes reales de febrero"],
  ["Qué otras transportadoras tiene activas", "se ven en Mastershop al generar una guía"],
  ["A qué ciudades llega cada transportadora", "pidiéndole a Mastershop su matriz de cobertura"],
  ["% de devolución por ciudad y transportadora", "se calcula con sus propios pedidos de Mastershop"],
  ["Retiro a un banco distinto de Bancolombia", "cuánto tarda y si tiene costo: se ve al pedir un retiro"],
  ["Plazo para responder una novedad", "pidiéndoselo a Mastershop"],
  ["Cajicá: si la cubre una bodega de Unmerco", "preguntándole a Unmerco"],
];

function responder(c: CiudadCO): Respuesta {
  const oficinas = oficinasDe(c, TR_MASTERSHOP), bodegas = bodegasDe(c), pago = pagoDe(c);
  return {
    hay: true, avisos: [pago],
    tarjetas: [
      ...bodegas.map((b) => ({
        nombre: `Unmerco, bodega ${titulo(b.bodega)}`, color: "verde" as const, titular: "1 a 2 días hábiles",
        lineas: ["Solo productos de Unmerco, con Swayp", ...b.corte.split(" | "), ...b.poblados.filter((p) => p.nota && limpio(p.nombre) === limpio(c.nombre)).map((p) => `Cubre: ${p.nota}`)],
      })),
      { nombre: textoRuteo(c.ruteo), color: "pendiente" as const, titular: "Ruteo vigente en esta ciudad", lineas: ["Sale del ruteo de VALESTORETEAM"] },
    ],
    nota: `${bodegas.length ? "" : "Aquí no hay bodega de Unmerco: calcule de 3 a 5 días hábiles. "}Todavía no tenemos el % de devolución por ciudad con Mastershop.${oficinas.length ? ANTICIPO : ""}`,
    oficinas,
  };
}

/** Colombia con Mastershop: bodegas de Unmerco, costos y ruteo. */
export function MastershopColombia() {
  return (
    <>
      <DireccionPais id="direccion-colombia-mastershop" lugarTxt="ciudad" ejemplo={EJEMPLO_CO} leer={leerBaseCO} responder={responder} sector={BARRIO} sinTxt="Si está bien escrita y no aparece, no está en el ruteo: confirme en Mastershop antes de despachar." />
      <NovedadPais id="novedad-colombia-mastershop" ejemplo="Envía: cliente no se encuentra, no cancela el recaudo" transportadoras={TR_MASTERSHOP} diccionarios={DICCIONARIOS_CO.filter((d) => TR_MASTERSHOP.includes(d.transportadora))} comunes={NOVEDADES_COMUNES} />
      <div className="rejilla-2">
        <CostosPais titulo="Costos con Mastershop" costos={COSTOS} />
        <div className="panel" style={{ marginTop: 12 }}>
          <h2>Fletes que ya le cobraron</h2>
          {FLETES.map(([n, v]) => <div key={n} style={{ marginTop: 4 }}><b>{n}:</b> {v}</div>)}
          <p className="nota" style={{ marginTop: 8 }}>Pedidos de Mastershop de febrero de 2026, de 1 a 3 unidades. La hoja no dice si el valor ya incluye el recaudo. Sirven de referencia: no son la tarifa oficial.</p>
        </div>
      </div>
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Bodegas de Unmerco</h2>
        <p className="nota">{BODEGAS_CO.length} bodegas. Despachan productos de Unmerco por Mastershop, con Swayp: 1 a 2 días hábiles en la ciudad de la bodega.</p>
        <details style={{ marginTop: 10 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>Qué cubre cada bodega y su hora de corte</summary>
          <div style={{ maxHeight: 420, overflowY: "auto", marginTop: 6 }}>
            {BODEGAS_CO.map((b) => <p key={b.bodega} style={{ margin: "8px 0", fontSize: 14 }}><b>{titulo(b.bodega)}, {b.departamento}.</b> {b.poblados.map((p) => p.nombre).join(", ")}.<br /><span className="nota">{b.corte}</span></p>)}
          </div>
        </details>
      </div>
      <Ciudades titulo="Cómo cobrar en cada ciudad" nota={`${CIUDADES_CO.length.toLocaleString("es-CO")} ciudades del ruteo de VALESTORETEAM. Toque una para ver su ruteo y si tiene bodega.`} lista={CIUDADES_CO} filtros={[]}
        grupos={[{ k: "verde", n: "Contra entrega" }, { k: "amarillo", n: "Flete antes de despachar" }, { k: "rojo", n: "Todo pago antes" }]}
        ver={(c) => ({ color: pagoDe(c).color, texto: pagoDe(c).corto })}
        detalle={(c) => [pagoDe(c).texto, `Ruteo: ${textoRuteo(c.ruteo)}.`, ...bodegasDe(c).map((b) => `Bodega de Unmerco: ${titulo(b.bodega)}.`)]} />
      <Falta con="Mastershop" datos={FALTA} />
    </>
  );
}
