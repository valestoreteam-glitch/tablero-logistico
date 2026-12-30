"""Arma data/sin-cobertura.json: los lugares que se descartan de la publicidad, país por país.

Uso: python3 scripts/generar-sin-cobertura.py <municipios-nicaragua.json> [carpeta de salida para CSV]
municipios-nicaragua.json: lista pública de municipios (github.com/kenny1504/Nicaragua-Departamentos-).
Sale de los mismos datos de las páginas de país: si cambia una cobertura, se vuelve a correr.
"""
import csv, json, os, re, sys, unicodedata

J = lambda f: json.load(open(f"data/{f}.json", encoding="utf-8"))
n = lambda s: re.sub("[^a-z0-9]+", " ", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode()).strip()

# Grupos: no-llega, sin-pago (llega, pero sin contra entrega confirmada), prepago (regla propia), confirmar, unmerco (depende del producto).

# ---------- Colombia
co, ef, bod = J("colombia"), J("effi-colombia"), J("bodegas-co")
DEP = {}
for d, v in {"Cauca": "El Bordo|Tunia|El Estrecho|El Plateado|Micay|Mondomo|Paispamba", "Cundinamarca": "Puerto Bogota|Subia|Cambao|Puente Quetame", "Nariño": "Carlosama|Berruecos|Piedrancha|Catambuco|Guachaves|Bocas de Satinga|Sotomayor",
             "Magdalena": "Gaira|Puebloviejo|Guacamayal|Cerro San Antonio|Taganga|Buritaca|Minca|San Angel", "Huila": "Caguan|Zuluaga|El Juncal|Fortalecillas", "Caldas": "Bajo Tablazo|Alto Tablazo|Bolivia|Guarinocito",
             "Santander": "El Centro|Cincelada|Cite|Olival|Puerto Araujo|Vado Real|Yarima", "Boyacá": "Belencito", "Bolívar": "Pontezuela|Pasacaballos|Tiquisio Nuevo", "Atlántico": "Puerto Giraldo|Campeche",
             "Norte de Santander": "Silos|Campo Dos|La Gabarra|San Bernardo de Bata", "Valle del Cauca": "Sonso|Borrero Ayerbe|El Queremal", "Meta": "Alto Pompeya|Uribe", "Chocó": "Bahia Solano Mutis|Belen de Bajira",
             "Guainía": "Barranco Minas", "Risaralda": "Caimalito", "Antioquia": "Carolina|Nueva Colonia", "Córdoba": "Carrillo", "Quindío": "El Caimo|Pueblo Tapado", "Tolima": "Herrera", "Casanare": "La Chaparrera",
             "Sucre": "Palmito", "La Guajira": "Palomino|Paraguachon", "Vaupés": "Yavarate"}.items():
    for x in v.split("|"):
        DEP[n(x)] = [d]
DEPARTAMENTOS = {n(b) for c in co["ciudades"] for b in c[1]} | {"colombia"}


def pago(textos, dep):
    """Transportadoras de Effi que confirman contra entrega en ese departamento, y las que llegan."""
    si, llega = [], []
    for nombre, t in zip(ef["transportadoras"], textos):
        if t.startswith("En "):
            t = next((x.split(": ", 1)[1] for x in re.split(r"(?<=\.) (?=En )|\. (?=En )", t) if x.startswith(f"En {dep}: ")), "")
        if t:
            llega.append(nombre)
        if t.lower().startswith("con contra entrega"):
            si.append(nombre)
    return si, llega


def bodega(nombre, deps):
    return next((b["bodega"] for b in bod if b["departamento"] in deps and any(n(p["nombre"]) in (n(nombre), n(nombre) + " islas") for p in b["poblados"])), None)


colombia, conPago = [], {}
for c, v in list(zip(co["ciudades"], ef["ciudades"])) + [([m, [d], None, None, None, []], v) for (m, d), v in zip(co["fuera"], ef["fuera"])]:
    nombre, deps, accion = c[0], c[1] or DEP.get(n(c[0]), []), c[3]
    if nombre == "El Peñol":  # El de Antioquia está en la base como "Peñol".
        deps = ["Nariño"]
    textos = [ef["textos"][i] for i in v]
    prepago = accion == "PREPAGO OBLIGATORIO"
    partes = [[d] for d in deps] if any(t.startswith("En ") for t in textos) else [deps]
    grupos = {}
    for p in partes:
        si, llega = pago(textos, p[0] if p else "")
        if accion is None and not llega:
            g, det = "no-llega", "Ninguna transportadora llega"
        elif not si and llega:
            g, det = "sin-pago", f"Llega {', '.join(llega)}, pero ninguna confirma contra entrega" + (". Falta confirmar Coordinadora: la matriz no lo dice y la cartelera de Effi dice que recauda en todos sus municipios" if "Coordinadora" in llega else "")
        elif not si and prepago:
            g, det = "sin-pago", "Está en la base como prepago obligatorio y Effi no la trae"
        elif prepago:
            g, det = "prepago", f"Regla propia: el cliente paga antes. En Effi sí hay contra entrega con {', '.join(si)}"
        else:
            conPago.setdefault(n(nombre), []).extend(p or ["otro departamento"])
            continue
        grupos.setdefault((g, det), []).extend(p)
    for (g, det), ds in grupos.items():
        colombia.append([nombre, " / ".join(ds), g, det, "", bodega(nombre, ds)])
for f in colombia:
    otros = sorted({d for d in conPago.get(n(f[0]), []) if d not in f[1].split(" / ")})
    ojo = []
    if n(f[0]) == "colombia":
        ojo.append("Es un municipio del Huila. No excluya el país")
    elif n(f[0]) in DEPARTAMENTOS:
        ojo.append("Es el municipio. No excluya el departamento del mismo nombre")
    if otros:
        ojo.append(f"No confundir con {f[0]} de {', '.join(otros)}, que sí tiene contra entrega")
    if " / " in f[1]:
        ojo.append("La base no dice cuál de los dos es: confírmelo antes de excluir")
    if not f[1]:
        ojo.append("La base no trae el departamento: confírmelo antes de excluir")
    f[4] = ". ".join(ojo)
sa = next(i for i, c in enumerate(co["ciudades"]) if n(c[0]) == "san andres")
colombia.append(["San Andrés", "San Andrés y Providencia", "unmerco", "Si no vende productos de Unmerco, excluya San Andrés de su publicidad. Si va a vender productos de Unmerco, inclúyala. Dato de Effi: Servientrega llega con contra entrega en 6 días, martes y jueves",
                 "No confundir con San Andrés de Sotavento (Córdoba) ni San Andrés de Cuerquia (Antioquia)", bodega("San Andrés", ["San Andrés y Providencia"])])
assert "Con contra entrega. Tarda 6 días" in ef["textos"][ef["ciudades"][sa][1]]
for f in colombia:
    if n(f[0]).startswith("providencia"):
        f[4] = "La bodega de Unmerco de San Andrés no despacha a Providencia: se excluye también si vende productos de Unmerco"

# ---------- Países con cobertura por lugar
def lugares(pais):
    j = J(pais)
    for l in j["lugares"]:
        yield l[0], l[1], {f[1] for t in l[3] for f in t}, [(j["transportadoras"][k], f) for k, t in enumerate(l[3]) for f in t]


honduras = [[m, d, "no-llega", "Ninguna transportadora de la base llega", "", None] for m, d, t, _ in lugares("honduras") if t == {2}]
rd = [[m, d, "no-llega" if t == {2} else "confirmar", "Gintracom no llega" if t == {2} else "Sale en zonas de riesgo, pero no en la lista de ciudades de Gintracom", "", None] for m, d, t, _ in lugares("republica-dominicana") if 0 not in t]

# Dropi Ecuador usa el nombre del cantón donde Effi usa el de la cabecera.
IGUAL_EC = {"Echandia": "Echeandía", "Espejo": "El Ángel", "Montufar": "San Gabriel", "San Pedro de Huaca": "Huaca", "San Miguel de Salcedo": "Salcedo", "La Villegas": "Las Villegas", "Coronel Marcelino Maridueña": "Marcelino Maridueña",
            "Gral Villamil": "Playas", "Gral Villamil Playas": "Playas", "Urbina Jado - Salitre": "Salitre", "Espíndola": "Amaluza", "Puyango": "Alamor", "La Toma": "Catamayo", "Morona": "Macas", "Santiago de Méndez": "Méndez",
            "Puerto Francisco de Orellana": "Francisco de Orellana", "Pastaza": "Puyo", "Loreto": "Loreto", "Las Naves": "Las Naves",
            "Yanzatza": "Yantzaza", "Santiago de Píllaro": "Píllaro", "Santo Domingo de los Colorados": "Santo Domingo", "Riochico": "Río Chico", "Bancos": "San Miguel de los Bancos", "Veitoria": "Victoria", "Gonzales Suárez": "González Suárez",
            "San Jose de Ancon": "Ancón", "Muey Gye": "Muey", "Jambeli Monteverde": "Monteverde", "Priorato": "La Dolorosa del Priorato", "Tarqui": "Tarqui Manabí", "Chinchipe": "Zumba", "Nangaritza": "Guayzimi", "Cuyabeno": "Tarapoa",
            "Eloy Alfaro": "Borbón", "Las Golondrinas": "Golondrinas", "La Independencia": "La Independencia", "Monterrey": "Monterrey"}
ec = list(lugares("ecuador"))
cubiertosEC = {}
for m, d, t, _ in ec:
    if 0 in t:
        cubiertosEC.setdefault(n(m), []).append(d)
ecuador, igualesEC = [], []
for m, d, t, _ in ec:
    if 0 in t:
        continue
    otro = IGUAL_EC.get(m)
    if otro:
        assert n(otro) in cubiertosEC, otro
        igualesEC.append([m, d, otro, cubiertosEC[n(otro)]])
        continue
    ecuador.append([m, d, "confirmar", "Dropi la trae sin trayecto asignado y Effi no la trae", "", None])

ni = {n(m): d for m, d, *_ in lugares("nicaragua")}
IGUAL_NI = {"la paz de carazo": "la paz carazo"}
REGION_NI = {"RAAN (Región Autónoma del Caribe Norte)": "Caribe Norte", "RAAS (Región Autónoma del Caribe Sur)": "Caribe Sur"}
nicaragua = [[m, REGION_NI.get(d["nombre"], d["nombre"]), "no-llega", "No está en las rutas de Drop que tenemos cargadas", "", None]
             for d in json.load(open(sys.argv[1], encoding="utf-8"))["departamentos"] for m in d["municipios"] if IGUAL_NI.get(n(m), n(m)) not in ni]

for f in nicaragua:
    if f[0] == "Totogalpa":
        f[2:5] = ["confirmar", "La lista de Drop trae «Tologalpa» en Chinandega, que parece ser este municipio", "Confirme con Drop"]

NOM_CL = {"Las Nieves - Rancagu": "Las Nieves (Rancagua)", "Olivar - Alto": "Olivar Alto", "Olivar - Bajo": "Olivar Bajo", "Tirua": "Tirúa", "El Melon": "El Melón", "Antartica": "Antártica", "Isla De Pascua": "Isla de Pascua", "Juan Fernandez": "Juan Fernández"}
chile = [[NOM_CL.get(m, m), r, "sin-pago" if "S" in c else "no-llega", "Blue Express llega, pero solo sin recaudo" if "S" in c else "Ninguna de las cuatro transportadoras llega", "", None] for r, m, c, _ in J("chile-dropi")["comunas"] if "A" not in c]

peru, soloPeru, dudaPeru = [], [], 0
for m, d, t, fs in lugares("peru"):
    if t == {5}:
        peru.append([m, d, "sin-pago", "Solo retiro en agencia Shalom, sin recaudo confirmado", "", None])
    elif 0 in t or 4 in t:
        soloPeru.append([m, d, ", ".join(sorted({k for k, f in fs if f[1] in (0, 4)})) + (" (en prueba)" if 0 not in t else "")])
    else:
        dudaPeru += 1

# Nombres repetidos dentro del país: se avisa para no excluir el que sí se atiende.
for filas, pais in ((honduras, "honduras"), (rd, "republica-dominicana"), (ecuador, "ecuador"), (nicaragua, "nicaragua"), (peru, "peru")):
    con = {}
    for m, d, t, _ in lugares(pais):
        if 0 in t:
            con.setdefault(n(m), []).append(d)
    for f in filas:
        otros = [d for d in con.get(n(f[0]), []) if d != f[1]]
        if otros and not f[4]:
            f[4] = f"No confundir con {f[0]} de {', '.join(otros)}, que sí tiene cobertura"
colombia = [f for i, f in enumerate(colombia) if [f[0], f[1], f[2]] not in [x[:3] for x in colombia[:i]]]

# Poblados sin ninguna transportadora, para confirmar direcciones. No son lugares que se puedan excluir en la pauta.
def poblados(pais):
    r = []
    for m, d, t, fs in lugares(pais):
        por = {}
        for _, f in fs:
            if f[0]:
                por.setdefault(n(f[0]), [f[0], set()])[1].add(f[1])
        r += [[d, m, p] for p, x in por.values() if x == {2}]
    return r


pob = {"Honduras": poblados("honduras"), "Guatemala": poblados("guatemala"), "Costa Rica": poblados("costa-rica")}
P = lambda nombre, modo, total, fuente, nota, filas, solo=None: {"nombre": nombre, "modo": modo, "total": total, "fuente": fuente, "nota": nota, "filas": sorted(filas, key=lambda f: (n(f[1]) or "zz", n(f[0]))), "solo": solo or [], "poblados": len(pob.get(nombre, []))}
largo = lambda f: len(J(f)["lugares"])
paises = [
    P("Colombia", "excluir", len(co["ciudades"]) + len(co["fuera"]), "Base propia de 1.120 ciudades, matriz de Effi del 25 de marzo de 2026 y bodegas de Unmerco", "", colombia),
    P("Chile", "excluir", len(J("chile-dropi")["comunas"]), "Cobertura de Dropi Chile, 28 de diciembre de 2026", "", chile),
    P("Honduras", "excluir", largo("honduras"), "Bases de Forza, Cargo Expreso, Moovin y Urbanbox", "La base dice a dónde llegan, no si recaudan en cada municipio.", honduras),
    P("República Dominicana", "excluir", largo("republica-dominicana"), "Lista de Gintracom por Effi, 27 de enero de 2026", "La lista dice a dónde llega Gintracom, no si recauda en cada ciudad.", rd),
    P("Ecuador", "excluir", largo("ecuador"), "Matriz de Effi de agosto de 2026 y ciudades de Dropi", "Son lugares por confirmar. Exclúyalos mientras Dropi o Effi respondan.", ecuador),
    P("Nicaragua", "excluir", 153, "Rutas de Drop / Boxful cargadas (74 destinos)", "Faltan cargar las rutas secundarias y terciarias de Drop: pueden sumar municipios. Exclúyalos hasta tenerlas.", nicaragua),
    P("Perú", "solo", largo("peru"), "Aviso de Swayp del 2 de diciembre de 2026, zonas de Alidriver y agencias Shalom", f"En Perú conviene pautar solo en los lugares con contra entrega. Otros {dudaPeru} distritos, casi todos de Lima, Callao y de las ciudades grandes, están por confirmar.", peru, soloPeru),
    P("Guatemala", "nada", largo("guatemala"), "Bases de Forza y Cargo Expreso", "Los 340 municipios tienen cobertura. En Ixchiguán (San Marcos) solo hay punto de encuentro.", []),
    P("Costa Rica", "nada", largo("costa-rica"), "Tiempos por cantón y matriz de Red Logistic por Effi", "Los 84 cantones tienen cobertura. Red Logistic no llega a los distritos Chirripó, Chira e Isla del Coco.", []),
    P("Venezuela", "pendiente", 0, "", "Todavía no hay lista de cobertura de DroPanas, así que no se puede decir qué excluir.", []),
]
json.dump({"fecha": "2026-12-29", "paises": paises}, open("data/sin-cobertura.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

for p in paises:
    g = {}
    for f in p["filas"]:
        g[f[2]] = g.get(f[2], 0) + 1
    print(p["nombre"], g, "solo:", len(p["solo"]), "poblados:", p["poblados"])
if len(sys.argv) > 2:
    json.dump({"iguales_ec": igualesEC, "poblados": pob}, open(os.path.join(sys.argv[2], "extra.json"), "w", encoding="utf-8"), ensure_ascii=False)
