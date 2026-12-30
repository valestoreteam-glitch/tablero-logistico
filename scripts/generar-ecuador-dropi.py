"""Genera data/ecuador-dropi.json con la carpeta pública de transportadoras de Dropi Ecuador.
Uso: python3 scripts/generar-ecuador-dropi.py <carpeta con los Excel>
Solo saca lo que usa un dropshipper: cobertura, días, tiempos, semáforo, sectores peligrosos y agencias (sin nombres ni teléfonos de personas)."""
import json, os, re, sys, unicodedata
from collections import defaultdict
import openpyxl

CARPETA, RAIZ = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
T = ["Laarcourier", "Servientrega", "Gintracom", "Veloces", "Urbano"]
VACIA = {"", "*", "-"}


def filas(archivo, hoja):
    s = openpyxl.load_workbook(os.path.join(CARPETA, archivo), data_only=True)[hoja]
    return [["" if v is None else re.sub(r"\s+", " ", str(v)).strip() for v in r] + [""] * 8 for r in s.iter_rows(values_only=True)]


def limpio(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9]+", " ", t)).strip()


MENORES = {"de", "del", "la", "las", "los", "el", "y", "en", "a", "al"}


def titulo(t):
    v = [p if re.fullmatch(r"[ivx]{2,}", p) is None else p.upper() for p in t.lower().split()]
    return " ".join(p if i and p in MENORES else (p[:1] + p[1:2].upper() + p[2:] if p[:1] == "(" else p[:1].upper() + p[1:]) for i, p in enumerate(v))


def tildes(t):
    """Tildes que los Excel de Dropi no traen, para los nombres más comunes."""
    for a, b in {"Jose": "José", "Garcia": "García", "Via": "Vía", "Simon": "Simón", "Bolivar": "Bolívar", "Martin": "Martín", "Maria": "María", "Jesus": "Jesús", "Peninsula": "Península", "Union": "Unión", "Belen": "Belén", "Bastion": "Bastión"}.items():
        t = re.sub(rf"\b{a}\b", b, t)
    return t


# Nombres con tilde y alias que ya están revisados en la página.
base = json.load(open(os.path.join(RAIZ, "data/ecuador.json"), encoding="utf-8"))["lugares"]
PROV = {limpio(l[1]): l[1] for l in base}
PROV.update({"zamora": "Zamora Chinchipe", "santo domingo": "Santo Domingo de los Tsáchilas", "sto domingo": "Santo Domingo de los Tsáchilas"})
PROV.setdefault("galapagos", "Galápagos")
BIEN = {(limpio(l[1]), limpio(l[0])): l for l in base}
prov = lambda p: PROV.get(limpio(p), titulo(p))
sin_par = lambda n: re.sub(r"\s*\(.*$", "", n).strip(" .-")

lugares, indice = [], defaultdict(list)
cob = filas("Cobertura con y sin recaudo.xlsx", "COBERTURAS DROPI")
esp = {(x[0].split(".")[0]): x for x in filas("Trayectos especiales.xlsx", "COBERTURAS") if x[0].split(".")[0].isdigit()}
for x in cob:
    if not re.match(r"\d", x[0]) or not x[1] or not x[2]:
        continue
    p, b = prov(x[2]), sin_par(x[1])
    ya = BIEN.get((limpio(p), limpio(b)))
    par = re.search(r"\((.*?)\)?$", x[1]) if "(" in x[1] else None
    nombre = (ya[0] if ya else titulo(b)) + (f" ({titulo(par.group(1))})" if par else "")
    alias = list(ya[2]) if ya else []
    if par:
        alias.append(ya[0] if ya else titulo(b))
    e = esp.get(x[0].split(".")[0])
    l = {"nombre": nombre, "prov": p, "alias": alias, "si": [x[3 + i] == "SI" for i in range(5)], "esp": [bool(e) and e[3 + i] == "SI" for i in range(5)], "nota": x[8], "sem": [0] * 5, "tiempo": [""] * 5, "dias": [""] * 5, "cond": [[] for _ in T], "zonas": [[] for _ in T], "ag": []}
    if limpio(nombre) == "daule":
        alias.append("La Aurora")
    rep = next((o for o in lugares if (o["nombre"], o["prov"]) == (nombre, p)), None)
    if rep:  # La lista de Dropi repite algunas ciudades: se juntan.
        rep["si"] = [a or b for a, b in zip(rep["si"], l["si"])]
        rep["esp"] = [a or b for a, b in zip(rep["esp"], l["esp"])]
        rep["nota"] = rep["nota"] or l["nota"]
        continue
    lugares.append(l)
    for n in {limpio(x[1]), limpio(b), limpio(nombre), *map(limpio, alias)}:
        indice[(limpio(p), n)].append(l)

IGUAL = {"guabo": "el guabo", "carmen": "el carmen", "concordia": "la concordia", "bahia": "bahia de caraquez", "joya de los sachas": "la joya de los sachas", "santo domingo": "santo domingo de los colorados", "puyo": "el puyo", "francisco de orellana": "el coca", "coca": "el coca", "nueva loja": "lago agrio", "banos de agua santa": "banos", "quininde": "rosa zarate", "bahia de caraquez": "bahia", "gral villamil playas": "playas", "santiago de mendez": "mendez", "santiago de pillaro": "pillaro", "san miguel de urcuqui": "urcuqui", "orellana": "el coca", "camilo ponce enriquez": "ponce enriquez"}
# Cantones que algún Excel trae en la provincia equivocada: se buscan en todo el país.
SIN_PROV = {"la mana", "pallatanga", "pimampiro", "suscal", "pangui", "el pangui", "ponce enriquez", "camilo ponce enriquez"}
faltan = defaultdict(set)


def hallar(p, c, de):
    """Los lugares de la lista de Dropi que corresponden a una ciudad de otra hoja."""
    pp, vistos = limpio(prov(p)) if p else None, []
    n0, n1 = limpio(c), limpio(sin_par(c))
    if n1 in SIN_PROV:
        pp = None
    par = re.search(r"\((.*?)\)?$", c)
    op = [n0, n1, IGUAL.get(n1, ""), *( [limpio(par.group(1))] if par else []), *(k for k, v in IGUAL.items() if v == n1), n1.replace("la ", "", 1) if n1.startswith("la ") else "la " + n1, "el " + n1]
    for n in filter(None, op):
        v = indice.get((pp, n), []) if pp else [l for (q, m), ls in indice.items() if m == n for l in ls]
        if v:
            # Con el mismo nombre completo gana ese; si no, valen todos los que se llaman así.
            exacto = [l for l in v if limpio(l["nombre"]) == n0]
            return exacto or v
    faltan[de].add(f"{c} · {p}")
    return vistos


DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]


def dias(v):
    i = [k for k in range(6) if v[k]]
    if len(i) > 2 and i == list(range(i[0], i[-1] + 1)):
        return f"{DIAS[i[0]]} a {DIAS[i[-1]]}"
    return ", ".join(DIAS[k] for k in i)


def rango(v):
    v = sorted({int(re.match(r"\d+", x).group()) for x in v if re.match(r"\d", x)})
    return "" if not v else f"{v[0]} horas" if len(v) == 1 else f"{v[0]} a {v[-1]} horas, según la ciudad de salida"


C = "Cobertura con y sin recaudo.xlsx"
CORTO = {"Lu": 0, "Ma": 1, "Mi": 2, "Ju": 3, "Vi": 4, "Sa": 5}
for x in filas(C, "DIAS DE COBERTURA LAAR"):
    if x[0] != "Quito" or not x[9]:
        continue
    for l in hallar(x[7], x[9], "días Laar"):
        s = set(x[11].split(","))
        l["dias"][0] = dias([d in s for d in CORTO])
        if x[14]:
            l["cond"][0] = ["Envíe con 1 día hábil de anticipación"]
p = ""
for x in filas(C, "DÍAS DE COBERTURA GINTRACOM")[2:]:
    p = x[0] or p
    if x[1] and x[2] in ("NORMAL", "ESPECIAL"):
        for l in hallar(p, x[1], "días Gintracom"):
            l["dias"][2] = "Lun a Sáb"
for x in filas(C, "DÍAS DE COBERTURA SERVI"):
    if x[1] not in ("NORTE", "SUR"):
        continue
    for l in hallar(x[3], x[4], "días Servientrega"):
        l["dias"][1], l["tiempo"][1] = dias(x[13:19]), rango([x[7], x[9], x[11]])
for x in filas(C, "DÍAS DE COBERTURA URBANO"):
    if not re.match(r"\d{4,}", x[0]):
        continue
    for l in hallar(x[3], x[1], "días Urbano"):
        if l["dias"][4] and limpio(x[1]) != limpio(x[2]):
            continue
        l["dias"][4] = dias([*x[10:15], ""])
        l["tiempo"][4] = "8 días laborables" if "DIAS" in x[6] else rango(x[6:10])
        o = x[15].upper()
        l["cond"][4] = [t for k, t in (("48 HORAS", "Despache con 48 horas de anticipación"), ("15 D", "Va cada 15 días"), ("1 VEZ", "Va una vez por semana"), ("SIN SERVICIO DE COD", "SOLO SIN RECAUDO")) if k in o]
for l in lugares:
    if l["si"][3]:
        l["dias"][3] = "Lun a Sáb"

for x in filas("semaforo/Semáforo de ciudades noviembre 2026.xlsx", "CIUDADES")[3:]:
    if x[0] and x[1]:
        for l in hallar(x[0], x[1], "semáforo"):
            # Orden del Excel: Laarcourier, Servientrega, Veloces, Gintracom, Urbano. 1 rojo, 2 amarillo, 3 verde, 4 gris.
            v = [int(float(c or 4)) for c in x[2:7]]
            l["sem"] = [v[0], v[1], v[3], v[2], v[4]]

GENERICAS = {"centro", "norte", "sur", "sector norte", "sector sur", "via principal", "isla", "puerto"}
Z = "Zonas peligrosas.xlsx"


def zona(p, c, z, k, de):
    z = re.sub(r"[,;]+", " ", z).strip(" .")
    if len(limpio(z)) < 4 or limpio(z) in GENERICAS:
        return
    for l in hallar(p, c, de):
        t = tildes(titulo(z))
        if t not in l["zonas"][k]:
            l["zonas"][k].append(t)


for x in filas(Z, "LAARCOURIER")[1:]:
    p, c = x[0], x[1]
    if limpio(c) == "pichincha":
        p, c = "PICHINCHA", "QUITO"
    if limpio(p) not in PROV:
        p = ""
    if c and c != "CIUDAD":
        zona(p, c, x[4] or x[3], 0, "zonas Laar")
for x in filas(Z, "SERVIENTREGA"):
    if x[0] in ("NORTE", "SUR"):
        zona("", x[2], x[3], 1, "zonas Servientrega")
p = c = ""
for x in filas(Z, "GINTRACOM")[1:]:
    p, c = x[0] or p, x[1] or c
    if x[2]:
        zona(p, c, x[2], 2, "zonas Gintracom")
for x in filas(Z, "VELOCES")[1:]:
    if "peligrosa" in x[13].lower():
        zona(x[1], x[2], x[4], 3, "zonas Veloces")

O = "Puntos de servicio (oficinas).xlsx"
hora_se = {limpio(x[4]): "; ".join(f"{a} {h}".replace("H", ":") for a, h in (("lunes a viernes", x[9]), ("sábado", x[10])) if h and "NO LAB" not in h.upper() and h != "-") for x in filas(O, "OF. SE")}
hora_la = {limpio(x[6]): (x[18], x[49]) for x in filas(O, "OF. LAAR")}
hora_ur = {limpio(x[2]): x[4] for x in filas(O, "OF. URBANO")}
sin_of = lambda d: re.sub(r"^OFICINA\s*\w+\s*-\s*", "", d, flags=re.I).strip(" .")


def agencia(p, c, quien, d, h):
    v = hallar(p, c, "agencias")
    d = d[:1].upper() + d[1:] if not d.isupper() else tildes(titulo(d))
    for l in v:
        l["ag"].append([quien, f"{d}{f'. Horario: {h[:1].lower() + h[1:]}' if h.strip() else ''}"])


for x in filas(O, "SERVIENTREGA"):
    if x[3].upper() == "SI" and x[4]:
        agencia(x[1], x[0], "Servientrega", sin_of(x[4]), hora_se.get(limpio(x[5]), "").replace(" A ", " a ").replace(" Y ", " y ").lower())
for x in filas(O, "LAARCOURIER")[3:]:
    if x[2]:
        h, r = hora_la.get(limpio(sin_of(x[2])), ("", "SI"))
        if r != "NO":
            agencia(x[0], x[1], "Laarcourier", sin_of(x[2]), h if h[:1] != "-" else "")
for x in filas(O, "URBANO")[3:]:
    if x[3] == "SI":
        agencia("", x[1] if limpio(x[1]) in ("milagro",) else x[0], "Urbano", sin_of(x[4]), hora_ur.get(limpio(sin_of(x[4])), ""))
# Gintracom y Veloces no manejan retiro en oficina para Dropi: no se listan.

tiempos, dd = [""], [""]
idx = lambda v, x: v.index(x) if x in v else (v.append(x), len(v) - 1)[1]
SEM = {1: "rojo", 2: "amarillo", 3: "verde"}
salida = []
for l in sorted(lugares, key=lambda l: (limpio(l["prov"]), limpio(l["nombre"]))):
    fs = []
    for k in range(5):
        if not l["si"][k]:
            fs.append([])
            continue
        solo_sin = "SOLO SIN RECAUDO" in l["cond"][k] or (k == 4 and "sin recaudo" in l["nota"])
        c = [t for t in l["cond"][k] if t != "SOLO SIN RECAUDO"]
        txt = ([("Solo sin recaudo: no sirve para contra entrega")] if solo_sin else []) + ["Trayecto especial" if l["esp"][k] else "Trayecto normal", *c]
        if "PELIGROSA" in l["nota"]:
            txt.append("Dropi la marca limitada por zona peligrosa")
        if l["sem"][k] in SEM:
            txt.append(f"Semáforo de entregas: {SEM[l['sem'][k]]}")
        fs.append([["", 3 if solo_sin else 0, idx(tiempos, l["tiempo"][k]), idx(dd, l["dias"][k]), "", ",".join(l["zonas"][k]), ". ".join(txt)]])
    salida.append([l["nombre"], l["prov"], sorted(set(l["alias"])), fs, l["ag"], [l["sem"][k] if l["si"][k] else 0 for k in range(5)]])
json.dump({"transportadoras": T, "tiempos": tiempos, "dias": dd, "lugares": salida}, open(os.path.join(RAIZ, "data/ecuador-dropi.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

print(len(salida), "lugares;", [sum(l["si"][k] for l in lugares) for k in range(5)], "por transportadora;", sum(len(l["ag"]) for l in lugares), "agencias")
print("sin días:", [sum(l["si"][k] and not l["dias"][k] for l in lugares) for k in range(5)], "sin semáforo:", [sum(l["si"][k] and l["sem"][k] not in SEM for l in lugares) for k in range(5)], "sectores:", [sum(len(l["zonas"][k]) for l in lugares) for k in range(5)], "con semáforo y sin cobertura:", [sum(not l["si"][k] and l["sem"][k] in SEM for l in lugares) for k in range(5)])
for k, v in faltan.items():
    print(k, len(v), sorted(v)[:45])
