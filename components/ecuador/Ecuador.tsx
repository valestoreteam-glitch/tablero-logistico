"use client";

import { useState } from "react";
import { DropiEcuador } from "@/components/ecuador/DropiEcuador";
import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DATOS_EC, leerDireccionEC, responderEC } from "@/lib/ecuador";

const CONFIG: ConfigPais = {
  id: "ecuador", nombre: "Ecuador", plataforma: "Effi y Dropi", moneda: "dólares",
  costosCon: "Effi",
  costos: [
    ["Flete con Gintracom, de 1 a 5 kg", "local US$2,74 (especial 3,46); provincial 4,04 (especial 4,76); nacional 4,76 (especial 5,48). La tarifa no aclara si incluye IVA"],
    ["Flete con Servientrega, hasta 2 kg, más IVA", "local US$2,82; cantonal 4,00; provincial 4,44; nacional 4,79; especial 6,66. Cada kilo de más, de 0,53 a 1,33"],
    ["Flete con Laarcourier, hasta 2 kg, más IVA", "urbano US$2,94; principal 3,79; secundaria 4,20; especial 4,46; oriente 5,92. Cada kilo de más, de 0,59 a 1,73"],
    ["Recaudo, más IVA", "Gintracom 3 %, mínimo US$1,50. Servientrega 4 %, mínimo US$1,50. Laarcourier 4 %, mínimo US$2"],
    ["Manejo (seguro)", "1 % más IVA. Servientrega no lo cobra hasta US$30 de valor declarado"],
    ["Devolución con Gintracom", "paga la ida y el manejo, sin recaudo ni regreso"],
    ["Devolución con Servientrega", "paga la ida, el manejo y también el recaudo"],
    ["Devolución con Laarcourier", "paga la ida, el manejo y US$1 más IVA por el regreso, sin recaudo"],
    ["Alistamiento", "US$1,10 más IVA hasta 5 unidades, solo si sale de la bodega de Effi"],
    ["Descuento por volumen al mes", "10 % desde 120 guías, 15 % desde 600, 20 % desde 1.200 y 25 % desde 1.800"],
    ["Retiro del dinero", "US$1 a un banco de un país donde opera Effi, como Colombia; US$35 a un país donde no opera. De lunes a sábado. También puede pagar por Payoneer y PayPal"],
    ["Con Dropi es aparte", "falta su tarifa"],
    ["Fuente", "propuesta comercial de Effi del 5 de diciembre de 2026"],
  ],
  transportadoras: ["Laarcourier", "Servientrega", "Veloces", "Gintracom", "Urbano", "Rocket"], datos: DATOS_EC, leer: leerDireccionEC, responder: responderEC,
  lugar: ["ciudad", "ciudades"], division: "provincia",
  ejemploDireccion: "Urb. La Joya, etapa Zafiro, mz 5 villa 12, Daule, Guayas",
  ejemploNovedad: "Laarcourier: no hay quien reciba",
  sector: { re: /\b(barrio|urb|urbanizacion|ciudadela|cdla|sector|conjunto|cooperativa|coop|recinto|etapa|lotizacion|parroquia)\b/, txt: "la urbanización, ciudadela o sector" },
  numeroTxt: "la dirección con número, o la manzana y la villa",
  palabras: [["barrio [barrio], [ciudad]", "[urbanización, ciudadela o sector], [ciudad]"], ["con barrio y ciudad", "con urbanización, ciudadela o sector y ciudad"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
};

const LADOS = [["effi", "Effi"], ["dropi", "Dropi"]] as const;
export type LadoEC = (typeof LADOS)[number][0];

/** Cada plataforma va completa en su lado, con sus propios costos y transportadoras. */
export function Ecuador({ inicial = "effi" }: { inicial?: LadoEC }) {
  const [lado, setLado] = useState<LadoEC>(inicial);
  const elegir = (x: LadoEC) => { setLado(x); window.history.replaceState(null, "", `?con=${x}`); };
  const pestanas = (
    <div role="group" aria-label="Plataforma con la que trabaja" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
      {LADOS.map(([id, nombre]) => (
        <button key={id} className="caja" aria-pressed={lado === id} onClick={() => elegir(id)} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, borderWidth: 2, borderColor: lado === id ? "#22d3ee" : undefined, background: lado === id ? "linear-gradient(135deg, #0891b2, #4f46e5 55%, #db2777)" : undefined }}>
          <span style={{ background: "#fff", borderRadius: 10, padding: "6px 10px", display: "inline-flex" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/logo/${id}`} alt="" style={{ height: 26, maxWidth: 90, objectFit: "contain" }} />
          </span>
          <b style={{ fontSize: 17 }}>Trabajo con {nombre}</b>
        </button>
      ))}
    </div>
  );
  if (lado === "dropi") return <DropiEcuador pestanas={pestanas} textos={CONFIG} />;
  return <PaginaPais c={{ ...CONFIG, plataforma: "Effi", transportadoras: DATOS_EC.transportadoras, costos: CONFIG.costos?.filter(([n]) => n !== "Con Dropi es aparte"), pestanas }} />;
}
