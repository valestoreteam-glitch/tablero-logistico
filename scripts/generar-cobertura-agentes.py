"""Arma data/cobertura-agentes.json para el buscador de cobertura de los agentes por país.

Uso: python3 scripts/generar-cobertura-agentes.py <carpeta base-maestra> <ciudades_colombia.csv>
Toma solo columnas logísticas (sin datos de pagos, clientes ni proveedores).
"""
import csv, json, sys, os

base, co = sys.argv[1], sys.argv[2]
out = {"filas": {}, "agencias": {}}
for r in csv.DictReader(open(os.path.join(base, "base_maestra.csv"), encoding="utf-8")):
    out["filas"].setdefault(r["pais"], []).append([
        r["departamento"], r["municipio"], r["localidad"], r["transportadora"],
        r["cobertura"], r["eta"], r["dias"], r["hub"], (r["notas"] or "")[:220],
    ])
for r in csv.DictReader(open(os.path.join(base, "agencias.csv"), encoding="utf-8")):
    out["agencias"].setdefault(r["pais"], []).append([
        r["departamento"], r["provincia"], r["distrito"], r["transportadora"], r["agencia"], r["direccion"], r["horario"],
    ])
filas = []
for r in csv.DictReader(open(co, encoding="utf-8")):
    filas.append([r["ciudad"], r["semaforo"], r["devolucion_pct"], r["forma_de_pago"], r["ruteo_recomendado"], r["menor_devolucion"],
                  r["bodega_unmerco"], r["corte_bodega"], r["entrega_producto_unmerco"], r["entrega_otro_proveedor"], r["oficinas_retiro"]])
out["colombia"] = filas
json.dump(out, open(os.path.join(os.path.dirname(__file__), "..", "data", "cobertura-agentes.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print({k: len(v) for k, v in out["filas"].items()}, {k: len(v) for k, v in out["agencias"].items()}, len(filas))
