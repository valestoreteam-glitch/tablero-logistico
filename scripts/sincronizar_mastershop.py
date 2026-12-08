"""Copia los pedidos de Mastershop a la base vale-logistica (Supabase) sin depender de Grok.
Corre en GitHub Actions cada 30 minutos. Necesita 3 secretos del repositorio:
  MASTERSHOP_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_KEY
No escribe datos personales del cliente (nombre, teléfono, dirección)."""
import json, os, sys, time, urllib.request, urllib.error
from datetime import datetime, timedelta, timezone

MS = "https://prod.api.mastershop.com"
DIAS = int(os.environ.get("DIAS_ATRAS", "5"))
CONFLICTO = os.environ.get("ON_CONFLICT", "plataforma,effi_id")
PAIS = {"COP": "Colombia", "PEN": "Perú", "USD": "Ecuador", "GTQ": "Guatemala", "CRC": "Costa Rica",
        "HNL": "Honduras", "NIO": "Nicaragua", "DOP": "República Dominicana", "CLP": "Chile", "VES": "Venezuela"}

def pedir(url, metodo="GET", cuerpo=None, cab=None, intentos=4):
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    for i in range(intentos):
        req = urllib.request.Request(url, data=datos, method=metodo, headers={"Content-Type": "application/json", "Accept": "application/json", "User-Agent": "Mozilla/5.0 (vale-sync)", **(cab or {})})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                t = r.read().decode() or "null"
                return json.loads(t)
        except urllib.error.HTTPError as e:
            if e.code == 429 and i < intentos - 1:
                time.sleep(int(e.headers.get("Retry-After", "5"))); continue
            raise SystemExit(f"Error {e.code} en {url.split('?')[0]}: {e.read().decode()[:300]}")

def pedidos_mastershop(llave, desde):
    out, pagina = [], 1
    while True:
        r = pedir(f"{MS}/api/orders/list?page={pagina}&limit=50", "POST", {"startDate": desde}, {"ms-api-key": llave})
        filas = r if isinstance(r, list) else (r or {}).get("data") or []
        if not filas: return out
        out += filas; pagina += 1

def num(v):
    try: return float(v)
    except (TypeError, ValueError): return None

def dias(a, b):
    try:
        f = lambda s: datetime.fromisoformat(str(s).replace("Z", "+00:00"))
        return max(0, (f(b) - f(a)).days)
    except Exception: return None

def convertir(o):
    st = int(o.get("idOrderStatus") or o.get("orderStatusId") or 0)
    nombre = str(o.get("orderStatus") or "").lower()
    if not st:
        st = 9 if "cancel" in nombre else 8 if "entreg" in nombre else 10 if "devuel" in nombre else 6 if "tr" in nombre and "nsito" in nombre else 1
    cli = o.get("clientInfo") or {}
    moneda = o.get("currency") or "COP"
    base = {"plataforma": "mastershop", "effi_id": int(o["idOrder"]), "pais": PAIS.get(moneda, "Colombia"),
            "moneda": moneda, "origen_dato": "mastershop_api"}
    ped = {**base, "pedido_externo": str(o.get("externalOrderId") or o["idOrder"]), "fecha_pedido": o.get("createdAt"),
           "departamento": cli.get("state"), "ciudad": cli.get("city"), "valor": num(o.get("totalOrder")),
           "estado": "cancelado" if st == 9 else "recibido" if st == 1 else "confirmado", "motivo": o.get("cancelReason")}
    guia = ent = None
    if o.get("carrierTrackingCode"):
        est = {8: "entregada", 10: "devuelta", 9: "cancelada"}.get(st) or ("con_novedad" if o.get("hasNovelty") else "en_transito" if st >= 5 else "creada")
        final = o.get("lastCarrierStatusUpdate") if st in (8, 10) else None
        guia = {**base, "transportadora": o.get("carrierName"), "numero_guia": str(o["carrierTrackingCode"]),
                "pedido_externo": ped["pedido_externo"], "departamento": cli.get("state"), "ciudad": cli.get("city"),
                "fecha_creacion": o.get("shipmentDate") or o.get("createdAt"), "fecha_estado_final": final, "estado": est,
                "flete": num(o.get("shippingRate")), "valor_recaudo": num(o.get("totalOrder")) if o.get("paymentMethod") == "cod" else None}
        if st in (8, 10):
            ent = {**base, "transportadora": o.get("carrierName"), "numero_guia": guia["numero_guia"], "ciudad": cli.get("city"),
                   "fecha_final": final, "resultado": "entregado" if st == 8 else "devuelto",
                   "dias_entrega": dias(guia["fecha_creacion"], final), "flete_ida": guia["flete"]}
    return ped, guia, ent

def subir(url, llave, tabla, filas):
    for i in range(0, len(filas), 500):
        pedir(f"{url}/rest/v1/{tabla}?on_conflict={CONFLICTO}", "POST", filas[i:i+500],
              {"apikey": llave, "Authorization": f"Bearer {llave}", "Prefer": "resolution=merge-duplicates,return=minimal"})
    print(f"{tabla}: {len(filas)} filas")

def main():
    faltan = [k for k in ("MASTERSHOP_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_KEY") if not os.environ.get(k)]
    if faltan:
        print("Faltan secretos en GitHub: " + ", ".join(faltan) + ". No se copió nada."); return
    desde = (datetime.now(timezone.utc) - timedelta(days=DIAS)).strftime("%Y-%m-%dT00:00:00Z")
    ordenes = pedidos_mastershop(os.environ["MASTERSHOP_API_KEY"].strip(), desde)
    print(f"Mastershop: {len(ordenes)} pedidos desde {desde}")
    P, G, E = [], [], []
    for o in ordenes:
        p, g, e = convertir(o); P.append(p); G += [g] if g else []; E += [e] if e else []
    url, llave = os.environ["SUPABASE_URL"].strip().rstrip("/"), os.environ["SUPABASE_SERVICE_KEY"].strip()
    for tabla, filas in (("pedidos", P), ("guias", G), ("entregas_devoluciones", E)):
        if filas: subir(url, llave, tabla, filas)

if __name__ == "__main__":
    main()
