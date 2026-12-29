"""Arma data/chile-dropi.json: cobertura y semáforo de entregas de Dropi Chile por comuna.

Fuente: carpeta pública de Dropi "Información Pública Transportadoras CHILE" (Drive), descargada el 28 dic 2026.
Uso: python3 scripts/generar-cobertura-chile.py <carpeta con los dos Excel>
Cada comuna: [región, comuna, cobertura, entregas]
  cobertura: una letra por transportadora (Blue Express, Starken, Veloces, Wiilog): A con y sin recaudo, S solo sin recaudo, N no llega
  entregas: % entregado de Blue Express, Starken y Veloces (null si no hay dato)
"""
import json, os, sys
import openpyxl

REGIONES = {
    "METROPOLITANA DE SANTIAGO": "Metropolitana de Santiago", "VALPARAISO": "Valparaíso", "BIO - BIO": "Biobío", "ATACAMA": "Atacama",
    "LIBERTADOR GENERAL BERNARDO O`HIGGINS": "O'Higgins", "ARAUCANÍA": "La Araucanía", "LOS LAGOS": "Los Lagos", "MAULE": "Maule",
    "ÑUBLE": "Ñuble", "COQUIMBO": "Coquimbo", "LOS RÍOS": "Los Ríos", "MAGALLANES Y LA ANTARTICA CHILENA": "Magallanes",
    "ANTOFAGASTA": "Antofagasta", "AYSÉN": "Aysén", "TARAPACÁ": "Tarapacá", "ARICA Y PARINACOTA": "Arica y Parinacota",
}
# Dato roto en el archivo de Dropi: 1,04 % de entrega de Veloces en Vitacura, cuando la siguiente más baja es 66 %. Se deja sin dato.
DESCARTAR = {("VITACURA", 2)}

carpeta = sys.argv[1]
hoja = lambda n: openpyxl.load_workbook(os.path.join(carpeta, n), data_only=True).worksheets[0]
sem = {}
for r in hoja("Semáforo de ciudades (Entregas).xlsx").iter_rows(min_row=6, values_only=True):
    if r[0]:
        n = str(r[0]).strip()
        sem[n] = [round(r[j + 1] * 100, 1) if isinstance(r[j + 1], (int, float)) and (n, j) not in DESCARTAR else None for j in range(3)]
filas = []
for r in hoja("Cobertura con y sin recaudo.xlsx").iter_rows(min_row=8, values_only=True):
    if not r[0]:
        continue
    si = [str(x).strip().lower() == "si" for x in r[2:10]]
    cob = "".join("A" if si[i] and si[i + 1] else "S" if si[i + 1] else "R" if si[i] else "N" for i in range(0, 8, 2))
    n = str(r[0]).strip()
    filas.append([REGIONES[str(r[1]).strip()], n.title(), cob, sem.get(n, [None] * 3)])
assert not set(sem) - {str(f[1]).upper() for f in filas}, "hay comunas del semáforo sin cobertura"
salida = os.path.join(os.path.dirname(__file__), "..", "data", "chile-dropi.json")
json.dump({"comunas": filas}, open(salida, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(filas), "comunas;", {t: sum(f[2][i] != "N" for f in filas) for i, t in enumerate(["Blue Express", "Starken", "Veloces", "Wiilog"])}, {f[2] for f in filas})
