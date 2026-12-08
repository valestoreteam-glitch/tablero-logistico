// Decide a dónde va cada pedido de Colombia y, si se le permite, lo sube a Mastershop.
//
// Reglas del dueño (8 dic 2026):
//   1. Retiro en oficina (etiqueta o nota "oficina")            -> Effi
//   2. Producto Unmerco y ciudad con bodega Unmerco              -> Mastershop (sale por Swayp, 1 a 2 días hábiles)
//   3. Producto Unmerco y ciudad SIN bodega Unmerco              -> Effi (3 a 5 días hábiles)
//   4. Producto de otro proveedor o carrito mezclado             -> Revisión del dueño (no se mueve solo)
//
// Recibe el pedido en JSON: el webhook "Creación de pedido" de Shopify tal cual, o un JSON simple
// { id, ciudad, departamento, pais, etiquetas, nota, cliente{...}, productos[{nombre, sku, cantidad, precio}], total, pago }.
//
// Modos:
//   sin parámetros   -> solo decide y guarda la decisión en la tabla rutas_pedidos (no crea nada en ninguna plataforma)
//   ?ejecutar=1      -> además crea el pedido en Mastershop cuando la decisión es Mastershop
// Seguridad: se exige ?clave=<RUTEO_CLAVE> (secreto de Supabase) para que nadie más pueda llamarla.
// Secretos: MASTERSHOP_API_KEY, RUTEO_CLAVE. SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY ya vienen en Supabase.
import BODEGAS from "./bodegas.json" with { type: "json" };

const MS = "https://prod.api.mastershop.com";
type Bodega = { b: string; c: string };
const bodegas = BODEGAS as Record<string, Bodega>;

export const normalizar = (s: unknown) =>
  String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/\(.*?\)/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

export type Producto = { nombre: string; sku: string | null; cantidad: number; precio: number; proveedor: string | null; id_producto?: number | null; id_variante?: number | null };
export type Pedido = {
  id: string; pais: string; ciudad: string; departamento: string; direccion: string; direccion2: string;
  etiquetas: string[]; nota: string; total: number; moneda: string; pago: string;
  cliente: { nombre: string; nombres: string; apellidos: string; telefono: string; correo: string };
  productos: Producto[]; envio: number;
};

const lista = (v: unknown): string[] => Array.isArray(v) ? v.map(String) : String(v ?? "").split(",").map((t) => t.trim()).filter(Boolean);

/** Acepta el pedido de Shopify o el JSON simple y lo deja en un solo formato. */
export function leerPedido(b: any): Pedido {
  const dir = b.shipping_address || {};
  const cli = b.cliente || {};
  const nombre = cli.nombre || dir.name || [dir.first_name, dir.last_name].filter(Boolean).join(" ") || "";
  const productos: Producto[] = (b.productos || b.line_items || []).map((p: any) => ({
    nombre: p.nombre ?? p.title ?? p.name ?? "", sku: p.sku || null, cantidad: Number(p.cantidad ?? p.quantity ?? 1),
    precio: Number(p.precio ?? p.price ?? 0), proveedor: p.proveedor ?? p.vendor ?? null,
  }));
  const envio = Number(b.envio ?? (b.shipping_lines || []).reduce((s: number, l: any) => s + Number(l.price || 0), 0) ?? 0);
  return {
    id: String(b.id_externo ?? b.name ?? b.id ?? ""),
    pais: b.pais ?? dir.country_code ?? dir.country ?? "CO",
    ciudad: b.ciudad ?? dir.city ?? "", departamento: b.departamento ?? dir.province ?? "",
    direccion: b.direccion ?? dir.address1 ?? "", direccion2: b.direccion2 ?? dir.address2 ?? "",
    etiquetas: lista(b.etiquetas ?? b.tags), nota: String(b.nota ?? b.note ?? ""),
    total: Number(b.total ?? b.total_price ?? 0), moneda: b.moneda ?? b.currency ?? "COP",
    pago: b.pago ?? (String(b.payment_gateway_names ?? b.gateway ?? "").toLowerCase().match(/cod|contra|cash|releasit/) ? "cod" : "cod"),
    cliente: { nombre, nombres: cli.nombres ?? dir.first_name ?? nombre.split(" ")[0] ?? "", apellidos: cli.apellidos ?? dir.last_name ?? nombre.split(" ").slice(1).join(" "),
      telefono: cli.telefono ?? dir.phone ?? b.phone ?? "", correo: cli.correo ?? b.email ?? "" },
    productos, envio: isNaN(envio) ? 0 : envio,
  };
}

const esColombia = (p: string) => ["co", "col", "colombia"].includes(normalizar(p));

/** Busca la bodega Unmerco de la ciudad. Prueba "ciudad", luego cada parte separada por coma o guion. */
export function bodegaDe(ciudad: string): Bodega | null {
  const c = normalizar(ciudad);
  if (bodegas[c]) return bodegas[c];
  for (const parte of String(ciudad).split(/[,\-\/]/)) {
    // "Bogotá D.C.": quita solo palabras sobrantes conocidas (no corta "Cartagena del Chairá" a "Cartagena")
    const k = normalizar(parte).replace(/\b(d c|dc|distrito capital|distrito|capital)\b/g, "").replace(/\s+/g, " ").trim();
    if (bodegas[k]) return bodegas[k];
  }
  return null;
}

export type Decision = {
  destino: "mastershop" | "effi" | "revisar" | "fuera_de_alcance";
  motivo: string; transportadora: string | null; bodega: string | null; corte: string | null; tiempo_entrega: string | null;
};

/** unmerco = mapa sku/nombre normalizado -> {id_producto, id_variante}; vale vacío si no hay tabla. */
export function decidir(p: Pedido, unmerco: Map<string, { id_producto: number; id_variante: number | null }>): Decision {
  const nada = { transportadora: null, bodega: null, corte: null, tiempo_entrega: null };
  if (!esColombia(p.pais)) return { destino: "fuera_de_alcance", motivo: "No es un pedido de Colombia", ...nada };
  const etiquetas = p.etiquetas.map(normalizar);
  // "oficina" en etiqueta o nota = retiro en oficina. En la dirección solo cuenta "retiro/recoge en oficina",
  // porque "Edificio X oficina 302" es una dirección normal.
  const dir = normalizar(p.direccion + " " + p.direccion2);
  if (etiquetas.some((t) => /\boficina\b/.test(t)) || /\boficina\b/.test(normalizar(p.nota))
    || /\b(retiro|retira|recoge|recoger|reclama|reclamar) (en )?(la )?oficina\b/.test(dir)) return { destino: "effi", motivo: "Retiro en oficina", ...nada, tiempo_entrega: "3 a 5 días hábiles" };
  if (!p.productos.length) return { destino: "revisar", motivo: "El pedido no trae productos", ...nada };
  const etiquetaUnmerco = etiquetas.some((t) => t.replace(/ /g, "") === "unmerco");
  const marcados = p.productos.map((x) => etiquetaUnmerco || !!x.proveedor && normalizar(x.proveedor).replace(/ /g, "").includes("unmerco")
    || unmerco.has(normalizar(x.sku)) || unmerco.has(normalizar(x.nombre)));
  if (marcados.every((m) => !m)) return { destino: "revisar", motivo: "Producto de otro proveedor: lo clasifica el dueño", ...nada, tiempo_entrega: "3 a 5 días hábiles" };
  if (!marcados.every(Boolean)) return { destino: "revisar", motivo: "Carrito mezclado (Unmerco y otro proveedor)", ...nada };
  if (!p.ciudad.trim()) return { destino: "revisar", motivo: "Falta la ciudad", ...nada };
  const b = bodegaDe(p.ciudad);
  if (!b) return { destino: "effi", motivo: "Unmerco, pero la ciudad no tiene bodega Unmerco", ...nada, tiempo_entrega: "3 a 5 días hábiles" };
  return { destino: "mastershop", motivo: "Unmerco con bodega en la ciudad", transportadora: "Swayp", bodega: b.b, corte: b.c, tiempo_entrega: "1 a 2 días hábiles" };
}

/** Arma el cuerpo de POST /api/orders de Mastershop. Devuelve error si falta el id de producto de Mastershop. */
export function cuerpoMastershop(p: Pedido, unmerco: Map<string, { id_producto: number; id_variante: number | null }>) {
  const items = p.productos.map((x) => ({ x, m: unmerco.get(normalizar(x.sku)) || unmerco.get(normalizar(x.nombre)) }));
  const faltan = items.filter((i) => !i.m).map((i) => i.x.nombre);
  if (faltan.length) return { error: `Falta el id de Mastershop de: ${faltan.join(", ")}` };
  const order_items = items.map(({ x, m }) => ({ id_product: m!.id_producto, id_variant: m!.id_variante ?? null, quantity: x.cantidad, sku: x.sku, name: x.nombre, weight: 1, price: x.precio }));
  const suma = order_items.reduce((s, i) => s + Math.round(i.price * 100) * i.quantity, 0);
  const cargo = Math.round(p.total * 100) - suma; // la API exige total = productos + cargos adicionales
  const dir = { zip: null, country: "CO", city: p.ciudad, address1: p.direccion, address2: p.direccion2 || null, full_name: p.cliente.nombre,
    first_name: p.cliente.nombres, last_name: p.cliente.apellidos || null, phone: p.cliente.telefono, company: null, state: p.departamento, district: null };
  return { cuerpo: {
    id_order: p.id, shipping_address: dir, billing_address: dir,
    order_transaction: { total: p.total, currency: "COP", payment_method: p.pago, payment_gateway: p.pago === "cod" ? "Contraentrega" : "Prepago" },
    customer: { full_name: p.cliente.nombre, first_name: p.cliente.nombres, last_name: p.cliente.apellidos || null, phone: p.cliente.telefono, email: p.cliente.correo || null, tags: [] },
    order_items, additional_charge: cargo > 0 ? [{ type_charge: "shipping", value: cargo / 100 }] : [],
    notes: [p.nota].filter(Boolean), tags: ["ruteo-automatico", "swayp"],
  } };
}

async function rest(ruta: string, metodo: string, cuerpo?: unknown, extra: Record<string, string> = {}) {
  const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/${ruta}`, { method: metodo, headers: { apikey: sk, Authorization: `Bearer ${sk}`, "Content-Type": "application/json", ...extra },
    body: cuerpo == null ? undefined : JSON.stringify(cuerpo) });
  const t = await r.text();
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}

if (import.meta.main) Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const clave = Deno.env.get("RUTEO_CLAVE");
  if (!clave || q.get("clave") !== clave) return Response.json({ error: "Clave de ruteo inválida" }, { status: 401 });
  try {
    const p = leerPedido(await req.json());
    const filas: any[] = await rest("productos_unmerco?select=sku,nombre,id_producto,id_variante", "GET").catch(() => []);
    const unmerco = new Map<string, { id_producto: number; id_variante: number | null }>();
    for (const f of filas) for (const k of [f.sku, f.nombre]) if (k) unmerco.set(normalizar(k), { id_producto: f.id_producto, id_variante: f.id_variante });
    const d = decidir(p, unmerco);
    let estado = d.destino === "mastershop" || d.destino === "effi" ? "decidido" : d.destino;
    let detalle: string | null = null, id_mastershop: string | null = null;
    if (q.get("ejecutar") && d.destino === "mastershop") {
      const c = cuerpoMastershop(p, unmerco);
      if ("error" in c) { estado = "revisar"; detalle = c.error!; }
      else {
        const r = await fetch(`${MS}/api/orders`, { method: "POST", headers: { "Content-Type": "application/json", "ms-api-key": (Deno.env.get("MASTERSHOP_API_KEY") || "").trim() }, body: JSON.stringify(c.cuerpo) });
        const t = await r.text();
        if (r.ok) { estado = "creado_mastershop"; try { id_mastershop = String(JSON.parse(t).idOrder ?? JSON.parse(t).data?.idOrder ?? ""); } catch { /* sin id */ } }
        else if (t.includes("409")) { estado = "creado_mastershop"; detalle = "Ya existía en Mastershop"; }
        else { estado = "error_mastershop"; detalle = `${r.status}: ${t.slice(0, 250)}`; }
      }
    }
    if (d.destino === "effi" && estado === "decidido") estado = "pendiente_effi";
    await rest("rutas_pedidos?on_conflict=pedido_externo", "POST", [{ pedido_externo: p.id, ciudad: p.ciudad, destino: d.destino, motivo: d.motivo,
      transportadora: d.transportadora, bodega: d.bodega, tiempo_entrega: d.tiempo_entrega, estado, detalle, id_mastershop, actualizado: new Date().toISOString() }],
      { Prefer: "resolution=merge-duplicates,return=minimal" });
    return Response.json({ ok: true, pedido: p.id, ...d, estado, detalle, id_mastershop });
  } catch (e) {
    return Response.json({ error: String((e as Error).message) }, { status: 500 });
  }
});
