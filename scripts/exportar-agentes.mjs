// Genera los paquetes de cada agente logístico (para cargar en Grok Bot) en la carpeta indicada.
// Uso: node scripts/exportar-agentes.mjs <carpeta-destino>
import { createJiti } from "jiti";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const raiz = resolve(import.meta.dirname, "..");
const jiti = createJiti(import.meta.url, { alias: { "@": raiz } });
const { AGENTES } = await jiti.import(join(raiz, "lib/agentes/paises.ts"));
const { paqueteMarkdown, fichaVendedor } = await jiti.import(join(raiz, "lib/agentes/paquete.ts"));

const destino = resolve(process.argv[2] ?? "agentes-pais");
mkdirSync(destino, { recursive: true });
const filas = [];
for (const a of AGENTES) {
  const base = `${a.codigo}_${a.pais.toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "_")}`;
  writeFileSync(join(destino, `AGENTE_${base}.md`), paqueteMarkdown(a));
  writeFileSync(join(destino, `FICHA_VENDEDOR_${base}.md`), fichaVendedor(a));
  filas.push(`| ${a.pais} | ${a.bot} | ${a.madurez} | AGENTE_${base}.md | FICHA_VENDEDOR_${base}.md | /agentes/${a.codigo.toLowerCase()} |`);
}
writeFileSync(join(destino, "AGENTES_TODOS_LOS_PAISES.md"), AGENTES.map((a) => paqueteMarkdown(a)).join("\n\n---\n\n"));
writeFileSync(
  join(destino, "00-LEEME.md"),
  [
    "# Agentes logísticos por país · paquetes para Grok Bot",
    "",
    "Cada AGENTE_*.md es el paquete completo del bot logístico del país: instrucciones, reglas, KPI, diccionario logístico, protocolos, glosario, documentos anexados y ficha del vendedor.",
    "Cada FICHA_VENDEDOR_*.md es lo que el bot logístico le pasa al asistente vendedor del mismo país.",
    "",
    "Cómo cargarlos: en Grok Bot abra el bot del país, pegue la sección 1 (instrucciones) en su configuración y suba el archivo completo a su base de conocimiento. Al vendedor del país súbale su FICHA_VENDEDOR.",
    "El mismo contenido se ve en el tablero, en Agentes por país (cada país tiene su página).",
    "",
    "| País | Bot | Base | Paquete | Ficha vendedor | Página en el tablero |",
    "|---|---|---|---|---|---|",
    ...filas,
  ].join("\n"),
);
console.log("Listo:", destino, AGENTES.length, "países");
