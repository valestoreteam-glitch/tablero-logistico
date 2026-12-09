"""Extrae el texto de las guías anexadas a Grok Bot para leerlas en el tablero.
Uso: python3 scripts/generar-textos-documentos.py <carpeta bots-grok/fuentes>
Requiere pdftotext y python-docx."""
import json, os, re, subprocess, sys
import docx

fuentes = sys.argv[1]
ARCH = {
  "bonificacion": "operaciones-reglas-kpi-novedades/Bonificacion Equipo Logistico.pdf",
  "proceso-novedades": "operaciones-reglas-kpi-novedades/Copia de 2. Proceso de novedades - BUHA_.docx",
  "formato-seguimiento": "operaciones-reglas-kpi-novedades/Copia de Formato de mensajes para seguimiento de pedidos - BUHA_.docx",
  "anticipo": "operaciones-reglas-kpi-novedades/Guía para pedir anticipo a oficina (1).pdf",
  "confirmar-bot": "operaciones-reglas-kpi-novedades/GUIA PARA CONFIRMAR CON BOT.pdf",
  "objeciones": "operaciones-reglas-kpi-novedades/Guía Gratuita – Psicología para Resolver Objeciones en Novedades.pdf",
  "comites": "operaciones-reglas-kpi-novedades/Cómo Implementar Comités Productivos en tu Tienda Virtual.pdf",
  "10-tareas": "operaciones-reglas-kpi-novedades/🧠 10 TAREAS INTELIGENTES que debe hacer un dueño de tienda virtual (y no morir en el intento).pdf",
  "tips": "operaciones-reglas-kpi-novedades/TIPS LOGISTICA (1).pdf",
  "qcommerce": "operaciones-reglas-kpi-novedades/dt-ebook-q-commerce_compressed (1) (1).pdf",
  "corte-bodegas": "colombia-unmerco/Pdf_corte_bodegas (2).pdf",
  "infografico-bodegas": "colombia-unmerco/Infográfico_bodegas (1).pdf",
  "plan-8-dias": "colombia-unmerco/PLAN_LOGISTICO_OPERATIVO_8_DIAS_LATAM_UNMERCO.docx",
}
out = {}
for k, rel in ARCH.items():
    p = os.path.join(fuentes, rel)
    if p.endswith(".pdf"):
        t = subprocess.run(["pdftotext", p, "-"], capture_output=True, text=True).stdout
    else:
        d = docx.Document(p)
        t = "\n".join(x.text for x in d.paragraphs)
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r"\n\s*\n+", "\n\n", t).strip()
    out[k] = t[:16000] + ("\n\n[…texto recortado; el documento completo está en la carpeta del proyecto]" if len(t) > 16000 else "")
json.dump(out, open(os.path.join(os.path.dirname(__file__), "..", "data", "documentos-texto.json"), "w", encoding="utf-8"), ensure_ascii=False)
print({k: len(v) for k, v in out.items()})
