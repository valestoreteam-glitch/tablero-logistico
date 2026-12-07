#!/usr/bin/env python3
"""Arma el respaldo del tablero desde el SQL y los CSV del material. No inventa filas."""
import csv
import json
import re
from pathlib import Path

RAIZ = Path("/cursor/stores/bot/logistica-centroamerica")
SQL = RAIZ / "tablero/supabase/02_datos.sql"
CANVAS = Path("/cursor/stores/user/canvases/9f589d16-9496-48fd-97e7-b41dd73b712b/source.canvas.tsx")
SALIDA = Path("/agent/repos/tmp-71ef433fac6f32c5/data")
SALIDA.mkdir(parents=True, exist_ok=True)


def partir_valores(raw: str):
    vals = []
    buf = []
    i = 0
    en = False
    while i < len(raw):
        c = raw[i]
        if en:
            if c == "'" and i + 1 < len(raw) and raw[i + 1] == "'":
                buf.append("'")
                i += 2
                continue
            if c == "'":
                en = False
                i += 1
                continue
            buf.append(c)
            i += 1
            continue
        if c == "'":
            en = True
            i += 1
            continue
        if c == ",":
            vals.append("".join(buf).strip())
            buf = []
            i += 1
            continue
        buf.append(c)
        i += 1
    if buf:
        vals.append("".join(buf).strip())
    return vals


def coercer(s: str):
    if s.lower() == "null":
        return None
    if re.fullmatch(r"-?\d+", s):
        return int(s)
    if re.fullmatch(r"-?\d+\.\d+", s):
        return float(s)
    return s


def leer_inserts(texto: str):
    filas = []
    for linea in texto.splitlines():
        linea = linea.strip()
        if not linea.startswith("insert into "):
            continue
        if linea.startswith("insert into fuentes_conexion") or linea.startswith("insert into paises"):
            continue
        m = re.match(r"insert into ([a-z_]+)\(([^)]+)\) values \((.*)\);$", linea)
        if not m:
            continue
        tabla, cols, raw = m.group(1), [c.strip() for c in m.group(2).split(",")], m.group(3)
        vals = [coercer(v) for v in partir_valores(raw)]
        if len(vals) != len(cols):
            raise SystemExit(f"{tabla}: {len(cols)} columnas y {len(vals)} valores")
        filas.append((tabla, dict(zip(cols, vals))))
    return filas


def titulo(nombre: str) -> str:
    menores = {"de", "del", "la", "las", "los", "y", "e"}
    partes = nombre.split()
    out = []
    for i, p in enumerate(partes):
        bajo = p.lower()
        out.append(bajo if i and bajo in menores else p[:1].upper() + p[1:].lower() if p else p)
    return " ".join(out)


def main():
    filas = leer_inserts(SQL.read_text(encoding="utf-8"))
    por = {}
    for tabla, fila in filas:
        por.setdefault(tabla, []).append(fila)

    sem = []
    desajuste = 0
    for f in por["semaforo_ciudades"]:
        tasa = f["tasa_devolucion"]
        if tasa is None:
            color = "pendiente"
        elif tasa < 24:
            color = "verde"
        elif tasa < 29:
            color = "amarillo"
        else:
            color = "rojo"
        guardado = (f.get("color") or "").upper()
        esperado = {"verde": "VERDE", "amarillo": "AMARILLO", "rojo": "ROJO", "pendiente": "SIN DATO"}[color]
        if guardado and guardado != esperado:
            desajuste += 1
        sem.append({
            "ciudad": titulo(f["ciudad"]),
            "clave": f["ciudad"],
            "tasa": tasa,
            "color": color,
            "ruteo": f.get("transportadora_ruteo"),
            "accion": f.get("accion_ruteo"),
            "dev": {
                "Envía": f.get("dev_envia"),
                "Servientrega": f.get("dev_servientrega"),
                "Coordinadora": f.get("dev_coordinadora"),
                "99 Minutos": f.get("dev_99_minutos"),
                "Domina": f.get("dev_domina"),
                "Interrapidísimo": f.get("dev_interrapidisimo"),
            },
        })

    resumen = []
    for f in por["resumen_transportadoras"]:
        resumen.append({
            "nivel": f["nivel"],
            "pais": f["pais"],
            "departamento": f.get("departamento"),
            "ciudad": titulo(f["ciudad"]) if f.get("ciudad") else None,
            "transportadora": f["transportadora"],
            "total": f["total_envios"],
            "entregados": f["entregados"],
            "devueltos": f["devueltos"],
            "novedad": f["con_novedad"],
            "efectividad": f["efectividad_pct"],
            "pctNovedad": f["pct_con_novedad"],
            "dias": f["dias_entrega_prom"],
            "flete": f["flete_prom"],
            "muestra": f["muestra"],
            "desde": f["primera_guia"],
            "hasta": f["ultima_guia"],
        })

    despacho = []
    for f in por["despacho_diario"]:
        despacho.append({
            "pais": f["pais"],
            "fecha": f["fecha"],
            "pedidos": f["pedidos_recibidos"],
            "guias": f["guias_creadas"],
            "fuente": f.get("fuente"),
        })

    unmerco = []
    for f in por["unmerco_paises"]:
        unmerco.append({
            "pais": f["pais"],
            "periodo": f["periodo"],
            "pedidos": f["pedidos"],
            "venta": f["venta_dolares"],
            "entrega": f["entrega_pct_tablero"],
            "devolucion": f["devolucion_pct_tablero"],
        })
    bodegas = [{"bodega": f["bodega"], "unidades": f["unidades"]} for f in por["unmerco_bodegas"]]

    (SALIDA / "semaforo.json").write_text(json.dumps(sem, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (SALIDA / "resumen.json").write_text(json.dumps(resumen, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (SALIDA / "despacho.json").write_text(json.dumps(despacho, ensure_ascii=False, indent=2), encoding="utf-8")
    (SALIDA / "unmerco.json").write_text(json.dumps({"paises": unmerco, "bodegas": bodegas}, ensure_ascii=False, indent=2), encoding="utf-8")

    # Cobertura embebida en el tablero anterior (cadenas reales, no inventadas).
    src = CANVAS.read_text(encoding="utf-8")

    def cadena(nombre: str) -> str:
        m = re.search(rf'const {nombre}(?::[^=]+)? = "((?:\\.|[^"\\])*)";', src)
        if not m:
            raise SystemExit(f"No está {nombre}")
        return m.group(1)

    def lista(nombre: str):
        m = re.search(rf"const {nombre}(?::[^=]+)? = \[(.*?)\];", src)
        if not m:
            raise SystemExit(f"No está {nombre}")
        return json.loads("[" + m.group(1) + "]")

    cobertura = {
        "DEP_GT": lista("DEP_GT"),
        "TXT_GT": cadena("TXT_GT"),
        "DEP_HN": lista("DEP_HN"),
        "TXT_HN": cadena("TXT_HN"),
        "DEP_PE": lista("DEP_PE"),
        "TXT_PE": cadena("TXT_PE"),
        "DEP_NI": lista("DEP_NI"),
        "TXT_NI": cadena("TXT_NI"),
        "DEP_CR": lista("DEP_CR"),
        "TXT_CR": cadena("TXT_CR"),
    }
    (SALIDA / "cobertura.json").write_text(json.dumps(cobertura, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # Oficinas de Colombia (listado del 20 de marzo de 2024).
    archivos = {
        "Coordinadora": RAIZ / "CO_OFICINAS_COORDINADORA.csv",
        "Domina": RAIZ / "CO_OFICINAS_DOMINA.csv",
        "Envía": RAIZ / "CO_OFICINAS_ENVIA.csv",
        "Interrapidísimo": RAIZ / "CO_OFICINAS_INTERRAPIDISIMO.csv",
        "Servientrega": RAIZ / "CO_OFICINAS_SERVIENTREGA.csv",
    }
    oficinas = []
    for nombre, ruta in archivos.items():
        with ruta.open(encoding="utf-8-sig", newline="") as fh:
            lector = csv.DictReader(fh)
            for fila in lector:
                oficinas.append({
                    "transportadora": nombre,
                    "tipo": (fila.get("Tipo") or "").strip(),
                    "nombre": (fila.get("Nombre") or "").strip(),
                    "direccion": (fila.get("Dirección") or fila.get("Direccion") or "").strip(),
                    "ciudad": (fila.get("Ciudad - Ubicación") or fila.get("Ciudad") or "").strip(),
                    "departamento": (fila.get("Dpto") or fila.get("Departamento") or "").strip(),
                    "recibe": (fila.get("Permite recibir mercancia") or "").strip(),
                    "retira": (fila.get("Permite retirar mercancia") or "").strip(),
                    "semana": (fila.get("Horario Lunes-Viernes") or "").strip(),
                    "sabado": (fila.get("Horario Sabados") or "").strip(),
                })
    (SALIDA / "oficinas.json").write_text(json.dumps(oficinas, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    bodegas_co = {}
    with (RAIZ / "CO_UNMERCO_bodegas.csv").open(encoding="utf-8-sig", newline="") as fh:
        for fila in csv.DictReader(fh):
            b = (fila.get("bodega") or "").strip()
            if not b:
                continue
            item = bodegas_co.setdefault(b, {"bodega": b, "corte": (fila.get("corte") or "").strip(), "poblados": []})
            pob = (fila.get("poblado_cubierto") or "").strip()
            nota = (fila.get("nota") or "").strip()
            if pob:
                item["poblados"].append({"nombre": pob, "nota": nota})
    (SALIDA / "bodegas-co.json").write_text(
        json.dumps(list(bodegas_co.values()), ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    from collections import Counter
    print("semaforo", len(sem), "desajuste color", desajuste)
    print("colores", Counter(s["color"] for s in sem))
    print("ruteo", Counter(s["ruteo"] for s in sem))
    print("accion", Counter(s["accion"] for s in sem))
    print("resumen", len(resumen), Counter(r["nivel"] for r in resumen))
    print("despacho", len(despacho), "unmerco", len(unmerco), "bodegas", len(bodegas))
    print("oficinas", len(oficinas), "bodegas co", len(bodegas_co))
    print("cobertura gt", cobertura["TXT_GT"].count(";"))


if __name__ == "__main__":
    main()
