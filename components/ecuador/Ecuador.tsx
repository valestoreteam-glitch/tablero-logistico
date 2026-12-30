"use client";

import { useState } from "react";
import { DropiEcuador } from "@/components/ecuador/DropiEcuador";
import { PaginaPais, type ConfigPais } from "@/components/pais/pagina-pais";
import { DICCIONARIOS_EC } from "@/lib/diccionarios-effi";
import { DATOS_EC, leerDireccionEC, responderEC } from "@/lib/ecuador";

const CONFIG: ConfigPais = {
  id: "ecuador", nombre: "Ecuador", plataforma: "Effi y Dropi", moneda: "dólares",
  transportadoras: ["Laarcourier", "Servientrega", "Veloces", "Gintracom", "Urbano", "Rocket"], datos: DATOS_EC, leer: leerDireccionEC, responder: responderEC,
  lugar: ["ciudad", "ciudades"], division: "provincia",
  ejemploDireccion: "Urb. La Joya, etapa Zafiro, mz 5 villa 12, Daule, Guayas",
  ejemploNovedad: "Laarcourier: no hay quien reciba",
  sector: { re: /\b(barrio|urb|urbanizacion|ciudadela|cdla|sector|conjunto|cooperativa|coop|recinto|etapa|lotizacion|parroquia)\b/, txt: "la urbanización, ciudadela o sector" },
  numeroTxt: "la dirección con número, o la manzana y la villa",
  palabras: [["barrio [barrio], [ciudad]", "[urbanización, ciudadela o sector], [ciudad]"], ["con barrio y ciudad", "con urbanización, ciudadela o sector y ciudad"], ["la misma ciudad", "la misma zona"], ["en la oficina [nombre de la oficina]", "en la agencia [nombre de la agencia]"], ["en la oficina", "en la agencia"]],
  diccionarios: DICCIONARIOS_EC, effi: "ecuador",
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
