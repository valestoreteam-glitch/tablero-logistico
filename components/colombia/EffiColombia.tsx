"use client";

import { ANTICIPO, BARRIO, Ciudades, EJEMPLO_CO, oficinasDe } from "@/components/colombia/comun";
import { PanelEffi } from "@/components/effi/PanelEffi";
import { DireccionPais, type Respuesta } from "@/components/pais/direccion-pais";
import { EffiPais } from "@/components/pais/effi-pais";
import { Falta } from "@/components/pais/falta";
import { NovedadPais } from "@/components/pais/novedad-pais";
import { PropuestaLogistica } from "@/components/propuesta/PropuestaLogistica";
import { COBERTURA_CO, fueraDeBase, leerDireccionCO, type CiudadCO } from "@/lib/colombia";
import { DICCIONARIOS_CO } from "@/lib/diccionarios-co";
import { DICCIONARIOS_EFFI_CO } from "@/lib/diccionarios-effi";
import { NOVEDADES_COMUNES } from "@/lib/novedades-comunes";
import type { Est } from "@/lib/paises";

export const TR_EFFI = ["Envía", "Servientrega", "Coordinadora", "Interrapidísimo", "Domina", "TCC"];
const LISTA = COBERTURA_CO.filter((c) => c.effi.length);
const DICCIONARIOS = [...DICCIONARIOS_CO, ...DICCIONARIOS_EFFI_CO].filter((d) => TR_EFFI.includes(d.transportadora));

/** Qué dice la matriz de una transportadora: recauda, depende del departamento o no se sabe. */
const estado = (t: string): Est => (/^con contra entrega/i.test(t) ? "verde" : /: con contra entrega/i.test(t) ? "amarillo" : /^sin contra entrega/i.test(t) ? "rojo" : "pendiente");
const TITULAR: Record<string, string> = { verde: "Con contra entrega", amarillo: "Depende del departamento", rojo: "Sin contra entrega", pendiente: "Contra entrega sin confirmar" };
const ORDEN: Est[] = ["verde", "amarillo", "pendiente", "rojo"];
const mejor = (c: CiudadCO): Est => ORDEN.find((k) => c.effi.some((x) => estado(x.texto) === k)) ?? "pendiente";
const resto = (t: string) => t.replace(/^(con|sin) contra entrega\.?\s*/i, "").replace(/\s*La lista no dice si recauda/, "").trim();

const FALTA: [string, string][] = [
  ["Costo de retirar por Payoneer y por PayPal", "la propuesta dice que se puede, pero no cuánto vale: con el asesor de Effi"],
  ["Contra entrega en los municipios sin confirmar", "son los que su matriz no aclara: con el asesor de Effi"],
  ["Peso mínimo de TCC cuando pasa de 5 kg", "la propuesta dice 30 kg en una página y 25 en otra: con el asesor de Effi"],
  ["% de devolución por ciudad", "se calcula con sus propios pedidos de Effi. La cartelera solo da el total del país"],
];

function responder(c: CiudadCO): Respuesta {
  const oficinas = oficinasDe(c, c.effi.map((x) => x.nombre)), si = c.effi.filter((x) => estado(x.texto) === "verde").map((x) => x.nombre);
  return {
    hay: true,
    avisos: [si.length ? { color: "verde", texto: `Contra entrega con ${si.join(", ")}.` } : mejor(c) === "amarillo" ? { color: "amarillo", texto: "La contra entrega depende del departamento: mire cada transportadora." } : { color: "amarillo", texto: "Sin contra entrega confirmada: pida el pago anticipado o confirme antes con Effi." }],
    tarjetas: [...c.effi].sort((a, b) => ORDEN.indexOf(estado(a.texto)) - ORDEN.indexOf(estado(b.texto))).map((x) => ({ nombre: x.nombre, color: estado(x.texto), titular: TITULAR[estado(x.texto)], lineas: [resto(x.texto)].filter(Boolean) })),
    nota: `Cobertura de la matriz de Effi del 25 de marzo de 2026.${oficinas.length ? ANTICIPO : ""}`,
    oficinas,
  };
}

/** Colombia con Effi: cobertura, costos por transportadora, avisos en vivo y reclamos. */
export function EffiColombia() {
  return (
    <>
      <DireccionPais id="direccion-colombia-effi" lugarTxt="ciudad" ejemplo={EJEMPLO_CO} leer={leerDireccionCO} responder={responder} fuera={fueraDeBase} sector={BARRIO} />
      <PropuestaLogistica pais="colombia" solo="effi" />
      <PanelEffi pais="colombia" />
      <NovedadPais id="novedad-colombia-effi" ejemplo="Coordinadora: cliente no se encuentra, no cancela el recaudo" transportadoras={TR_EFFI} diccionarios={DICCIONARIOS} comunes={NOVEDADES_COMUNES} />
      <EffiPais pais="Colombia" />
      <Ciudades titulo="Cobertura de Effi" nota={`${LISTA.length.toLocaleString("es-CO")} ciudades y municipios de su matriz del 25 de marzo de 2026. Toque uno para ver cada transportadora.`} lista={LISTA} filtros={TR_EFFI}
        grupos={[{ k: "verde", n: "Con contra entrega" }, { k: "amarillo", n: "Depende del departamento" }, { k: "pendiente", n: "Sin confirmar o no llega" }, { k: "rojo", n: "Sin contra entrega" }]}
        ver={(c, t) => { const x = c.effi.find((y) => y.nombre === t), k = t === "Todas" ? mejor(c) : x ? estado(x.texto) : "pendiente"; return { color: k, texto: t !== "Todas" && !x ? "no llega" : k === "verde" ? "contra entrega" : k === "rojo" ? "pago antes" : k === "amarillo" ? "según depto." : "sin confirmar" }; }}
        detalle={(c) => c.effi.map((x) => `${x.nombre}: ${x.texto}.`)} />
      <Falta con="Effi" datos={FALTA} />
    </>
  );
}
