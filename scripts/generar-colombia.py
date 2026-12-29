"""Arma data/colombia.json: ciudades del semáforo con su departamento.

Uso: python3 scripts/generar-colombia.py <municipios.json>
municipios.json: lista pública de municipios por departamento (github.com/marcovega/colombia-json).
Cada ciudad: [nombre, [departamentos posibles], tasa, acción, ruteo, [% devolución por transportadora]]
"""
import json, re, sys, unicodedata

def n(s):
    return re.sub("[^a-z0-9]+", " ", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode()).strip()

# Sufijos del archivo del semáforo que no dejan duda.
SUFIJO = {"q": ["Quindío"], "ant": ["Antioquia"], "a": ["Antioquia"], "ca": ["Cauca"], "v": ["Valle del Cauca"], "na": ["Nariño"], "n": ["Nariño"],
          "mag": ["Magdalena"], "cor": ["Córdoba"], "caq": ["Caquetá"], "cl": ["Caldas"], "p": ["Putumayo"], "bol": ["Bolívar"], "t": ["Tolima"], "h": ["Huila"], "hul": ["Huila"],
          "m": ["Meta", "Magdalena"], "c": ["Cauca", "Cesar", "Casanare", "Cundinamarca", "Caquetá", "Córdoba", "Caldas"], "s": ["Santander", "Sucre"], "b": ["Bolívar", "Boyacá"]}
OTROS = {"bogota": ["Cundinamarca"], "cartagena": ["Bolívar"], "cucuta": ["Norte de Santander"], "buga": ["Valle del Cauca"], "tolu": ["Sucre"], "mompox": ["Bolívar"],
         "cali": ["Valle del Cauca"], "tumaco": ["Nariño"], "ubate": ["Cundinamarca"], "codazzi": ["Cesar"], "lorica": ["Córdoba"], "santafe de antioquia": ["Antioquia"], "since": ["Sucre"],
         "barcelona": ["Quindío"], "llorente": ["Nariño"], "bruselas": ["Huila"], "rozo": ["Valle del Cauca"], "bayunca": ["Bolívar"], "san antonio de prado": ["Antioquia"], "doradal": ["Antioquia"],
         "florencia": ["Caquetá"], "mosquera": ["Cundinamarca"], "san andres": ["San Andrés y Providencia"], "sabanalarga": ["Atlántico"]}
# Municipios que en la base están con otro nombre: no se cuentan como "fuera".
OTRO_NOMBRE = {n(x) for x in ["Donmatías", "El Retiro", "Santa Fe de Antioquia", "Yondó", "Cartagena de Indias", "Mompós", "Montecristo", "Tiquisio", "Paz del Río", "López de Micay",
    "Agustín Codazzi", "La Gloria (Cesar)", "Manaure Balcón del Cesar", "Bahía Solano", "El Colegio", "San Juan de Rioseco", "La Apartada", "Inírida", "El Pital", "Isnos", "Cerro de San Antonio",
    "Chibolo", "Pijiño del Carmen", "Pueblo Viejo", "Sabanas de San Ángel", "La Uribe", "Vista Hermosa", "Cuaspud", "El Tablón", "Olaya Herrera", "Santacruz", "La Playa de Belén",
    "Salazar de Las Palmas", "Santo Domingo de Silos", "Puerto Leguízamo", "Valle del Guamuez", "El Socorro", "San Antonio de Palmito", "El Espinal", "Ansermanuevo", "Calima", "Carolina del Príncipe"]}
deps = {}
for d in json.load(open(sys.argv[1], encoding="utf-8")):
    nombre = "San Andrés y Providencia" if n(d["departamento"]).startswith("san andres") else d["departamento"]
    for c in d["ciudades"]:
        deps.setdefault(n(c), []).append(nombre)
sem = json.load(open("data/semaforo.json", encoding="utf-8"))
cols = list(sem[0]["dev"])
filas, sin = [], []
for x in sem:
    m = re.match(r"^(.*?)\s*\((\w+)\)$", x["ciudad"])
    base = re.sub(r" B$", "", m[1] if m else x["ciudad"])
    pos = OTROS.get(n(base)) or deps.get(n(base), [])
    if m and m[2] in SUFIJO:
        pos = [d for d in pos if d in SUFIJO[m[2]]] or (SUFIJO[m[2]] if len(SUFIJO[m[2]]) == 1 else [])
    if not pos:
        sin.append(x["ciudad"])
    filas.append([base if m and m[2] in SUFIJO else x["ciudad"].removesuffix(" B"), sorted(set(pos)), x["tasa"], x["accion"], x["ruteo"], [x["dev"][c] for c in cols]])
# El mismo nombre repetido: los que traen sufijo le quitan su departamento al que no lo trae.
for f in filas:
    otros = {d for g in filas if g is not f and n(g[0]) == n(f[0]) and len(g[1]) == 1 for d in g[1]}
    if len(f[1]) > 1 and set(f[1]) - otros:
        f[1] = [d for d in f[1] if d not in otros]
faltan = sorted({(c["departamento"], m) for c in json.load(open(sys.argv[1], encoding="utf-8")) for m in c["ciudades"]} - set())
bases = {n(f[0]) for f in filas}
fuera = [[m, d] for d, m in faltan if n(m) not in bases and n(m) not in OTRO_NOMBRE]
json.dump({"columnas": cols, "ciudades": filas, "fuera": fuera}, open("data/colombia.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(filas), "ciudades;", len(sin), "sin departamento:", sin[:200])
print(sum(len(f[1]) > 1 for f in filas), "con varios;", [(f[0], f[1]) for f in filas if len(f[1]) > 1][:60])
print(len(fuera), "municipios que no están en la base:", [m for m, _ in fuera])
