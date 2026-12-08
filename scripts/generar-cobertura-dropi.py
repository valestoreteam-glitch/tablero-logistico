"""Arma data/dropi-cobertura.json: ciudades con cobertura de Dropi por país, para el buscador de /agentes.

Fuente: catálogo de ciudades y transportadoras del panel de Dropi de cada país (app.dropi.ec…), copiado el 8 dic 2026
a scripts/fuentes/dropi-<pais>-ciudades.txt con el formato  PROVINCIA=CIUDAD~T,CIUDAD~T,…
T = trayecto de Dropi: P principal, S secundario, E especial, O oriente, G Galápagos, - sin trayecto asignado.
Todas las ciudades de Ecuador aceptan pedidos con recaudo (contra entrega) y sin recaudo.
Uso: python3 scripts/generar-cobertura-dropi.py
"""
import json, os

AQUI = os.path.dirname(__file__)
TRAYECTO = {"P": "Trayecto principal", "S": "Trayecto secundario", "E": "Trayecto especial", "O": "Trayecto oriente",
            "G": "Trayecto Galápagos", "-": "Sin trayecto asignado en Dropi"}
PAISES = {
    "EC": {"pais": "Ecuador", "archivo": "dropi-ec-ciudades.txt",
           "transportadoras": ["Laarcourier", "Servientrega", "Veloces", "Gintracom", "Urbano", "Rocket"],
           "recaudo": "Con recaudo (contra entrega) y sin recaudo"},
}
out = {"leyenda": TRAYECTO, "paises": {}}
for codigo, p in PAISES.items():
    ruta = os.path.join(AQUI, "fuentes", p["archivo"])
    if not os.path.exists(ruta):
        continue
    filas = []
    for linea in open(ruta, encoding="utf-8").read().strip().splitlines():
        prov, ciudades = linea.split("=", 1)
        for c in ciudades.split(","):
            nombre, t = c.rsplit("~", 1)
            filas.append([prov.strip(), nombre.strip(), t])
    out["paises"][codigo] = {"pais": p["pais"], "transportadoras": p["transportadoras"], "recaudo": p["recaudo"],
                             "fuente": "Catálogo de ciudades del panel de Dropi (8 dic 2026)", "ciudades": filas}
json.dump(out, open(os.path.join(AQUI, "..", "data", "dropi-cobertura.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print({k: len(v["ciudades"]) for k, v in out["paises"].items()})
