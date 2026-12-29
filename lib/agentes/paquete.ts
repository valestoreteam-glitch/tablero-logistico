import { ESTADOS_VALIDACION, ESTRUCTURA_DIRECCION, FORMATO_RESPUESTA, GLOSARIO, INCENTIVOS, KPIS_OFICIALES, KPIS_SEGUIMIENTO, PLANILLA_KPI, PROTOCOLOS, REGLAS_GENERALES } from "@/lib/agentes/conocimiento";
import { documentosDe } from "@/lib/agentes/documentos";
import { DICC_POR_ID, NOVEDADES_COMUNES, type Novedad } from "@/lib/agentes/novedades";
import type { AgentePais } from "@/lib/agentes/paises";
import { paisPorNombre } from "@/lib/paises";

const QUIEN: Record<string, string> = { tienda: "La tienda", transportadora: "La transportadora (no se responde)", plataforma: "Por la plataforma" };

function filaNovedad(n: Novedad): string {
  return `- **${n.nombre}.** ${n.significa} Quién la resuelve: ${QUIEN[n.quien]}. Cómo: ${n.como}${n.noHacer ? ` No hacer: ${n.noHacer}` : ""}`;
}

export function fichaVendedor(a: AgentePais): string {
  const p = paisPorNombre(a.pais);
  return [
    `# Ficha para el asistente vendedor · ${a.pais}`,
    "",
    `La entrega ${a.bot} (agente logístico) al vendedor de ${a.pais}. Sirve para decirle al cliente cómo paga, qué transportadoras hay, cuánto tarda y dónde retira, sin inventar nada.`,
    "",
    "## Qué decirle al cliente",
    ...a.vendedor.map((x) => `- ${x}`),
    "",
    "## Transportadoras que operan",
    p && p.transp.length ? p.transp.map((t) => `- ${t}`).join("\n") : "- Pendiente: las pasará el dueño.",
    "",
    "## Tiempos de entrega",
    ...a.tiempos.map(([k, v]) => `- ${k}: ${v}`),
    "",
    "## Retiro en oficina",
    ...a.retiro.map((x) => `- ${x}`),
    "",
    "## Estructura de la dirección",
    ESTRUCTURA_DIRECCION[a.pais] ?? "Pendiente.",
  ].join("\n");
}

export function paqueteMarkdown(a: AgentePais): string {
  const p = paisPorNombre(a.pais);
  const dicc = a.diccionarios.map((id) => DICC_POR_ID[id]).filter(Boolean);
  const docs = documentosDe(a.pais);
  const out: string[] = [
    `# Agente logístico ${a.pais} · paquete de conocimiento para Grok Bot`,
    "",
    `Bot en Grok Bot: **${a.bot}**. Generado desde el tablero logístico (proyecto central). Cargar este archivo completo en el bot y en su base de conocimiento.`,
    "",
    "## 1. Instrucciones del bot (pegar en la configuración)",
    "",
    "```",
    a.instrucciones,
    "```",
    "",
    "## 2. Datos del país",
    `- Moneda: ${p?.moneda ?? "pendiente"}`,
    `- Plataforma: ${p?.plataforma ?? "pendiente"}`,
    `- Datos en vivo en el tablero: ${a.datosEnVivo}`,
    `- Transportadoras: ${p && p.transp.length ? p.transp.join(", ") : "pendientes (las pasará el dueño)"}`,
    `- Estado de la base: ${a.madurez === "completa" ? "completa" : a.madurez === "parcial" ? "parcial" : "pendiente"}`,
    `- Hora de corte: ${p?.corte ?? "sin corte"}`,
    `- Anticipo: ${p?.anticipo ?? "no aplica"}`,
    `- Mismo día: ${p?.mismoDia ?? "no se promete"}`,
    `- Bodegas: ${p?.bodegas ?? "pendiente"}`,
    "",
    "## 3. Reglas del país",
    ...a.reglas.map((x) => `- ${x}`),
    ...(a.reclamos
      ? ["", `### ${a.reclamos.titulo}`, a.reclamos.resumen, "", ...a.reclamos.pasos.map((x, i) => `${i + 1}. ${x}`), "", ...a.reclamos.motivos.map(([k, v]) => `- **${k}:** ${v}`), ...a.reclamos.ojo.map((x) => `- ${x}`)]
      : []),
    "",
    "## 4. Reglas generales (todos los agentes)",
    ...REGLAS_GENERALES.map((r) => `- **${r.titulo}.** ${r.texto}`),
    "",
    "## 5. Estados de validación y formato de respuesta",
    ...ESTADOS_VALIDACION.map((e) => `${e.n}. **${e.nombre}**: ${e.cuando}`),
    "",
    "```",
    FORMATO_RESPUESTA,
    "```",
    "",
    "## 6. Estructura de la dirección",
    ESTRUCTURA_DIRECCION[a.pais] ?? "Pendiente.",
    "",
    "## 7. Tiempos de entrega",
    ...a.tiempos.map(([k, v]) => `- ${k}: ${v}`),
    "",
    "## 8. Retiro en oficina",
    ...a.retiro.map((x) => `- ${x}`),
    "",
    "## 9. KPI del asesor logístico",
    `Jornada: ${PLANILLA_KPI.jornada} ${PLANILLA_KPI.como}`,
    "",
    "| KPI | Fórmula | Meta | Semáforo | Bono |",
    "|---|---|---|---|---|",
    ...KPIS_OFICIALES.map((k) => `| ${k.nombre} | ${k.formula} | ${k.meta} | ${k.alerta} | ${k.bono ? "Sí" : "No"} |`),
    "",
    `Bono: ${PLANILLA_KPI.bono}`,
    "",
    `Seguimiento sin meta: ${KPIS_SEGUIMIENTO.join("; ")}.`,
    "",
    `Razones de no montaje: ${PLANILLA_KPI.razonesNoMontaje.join(", ")}.`,
    `Causas de novedad: ${PLANILLA_KPI.causasNovedad.join(", ")}.`,
    `Motivos de no solución: ${PLANILLA_KPI.motivosNoSolucion.join(", ")}.`,
    "",
    "### Incentivos operacionales (referencia)",
    ...INCENTIVOS.map((i) => `- ${i.cargo}: ${i.variable}. ${i.tramos.map(([a1, b]) => `${a1} → ${b}`).join("; ")}.`),
    "",
    "## 10. Diccionario de novedades",
  ];
  if (dicc.length) {
    for (const d of dicc) {
      out.push("", `### ${d.transportadora}`, "Plazos:", ...d.plazos.map((x) => `- ${x}`), "", "Estados:", ...d.estados.map(([k, v]) => `- **${k}:** ${v}`), "", "Novedades:", ...d.novedades.map(filaNovedad));
    }
  } else {
    out.push("", `${a.pais} todavía no tiene diccionario propio de sus transportadoras. Regla del dueño: se aplican las mismas reglas de Colombia cambiando el nombre de la transportadora o paquetera.`, "", ...NOVEDADES_COMUNES.map(filaNovedad));
  }
  out.push(
    "",
    "## 11. Protocolos",
    ...PROTOCOLOS.flatMap((pr) => ["", `### ${pr.titulo}`, `Fuente: ${pr.fuente}.`, ...pr.pasos.map((x, i) => `${i + 1}. ${x}`)]),
    "",
    "## 12. Glosario logístico",
    ...GLOSARIO.map((g) => `- **${g.termino}:** ${g.significado}`),
    "",
    "## 13. Documentos anexados",
    ...docs.map((d) => `- **${d.titulo}** (${d.tipo})${d.archivo ? ` · archivo: bots-grok/fuentes/${d.archivo}` : ""}${d.drive ? ` · Drive: ${d.drive}` : ""}. ${d.resumen}${d.aviso ? ` ATENCIÓN: ${d.aviso}` : ""}`),
    "",
    "## 14. Pendientes del país",
    ...(a.pendientes.length ? a.pendientes.map((x) => `- ${x}`) : ["- Ninguno."]),
    "",
    "---",
    "",
    fichaVendedor(a),
  );
  return out.join("\n");
}
