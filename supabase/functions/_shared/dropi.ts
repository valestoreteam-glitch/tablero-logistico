// Código común de Dropi: países, llamadas a la API de integraciones y traducción de una orden a las tablas del tablero.
// Documentación oficial (Swagger): https://api.dropi.co/integrations/documentation (revisada el 8 dic 2026).
// Cada país tiene su propia API y su propio token: api.dropi.ec (Ecuador), api.dropi.cl (Chile), api.dropi.co (Colombia)…
// El token se crea en Dropi › Configuración › Integraciones (tienda de integración) y va en la cabecera `dropi-integration-key`.
// Nunca se guarda nombre, teléfono, documento ni dirección del cliente.
import { registrarMovimiento } from "./movimientos.ts";

export type PaisDropi = { codigo: string; pais: string; moneda: string; api: string; panel: string; prefijo: number };

// `prefijo` separa los números de orden de cada país dentro de la misma plataforma "dropi"
// (la orden 5120 de Ecuador y la 5120 de Chile son pedidos distintos): effi_id = prefijo + id de Dropi.
export const PAISES_DROPI: Record<string, PaisDropi> = {
  EC: { codigo: "EC", pais: "Ecuador", moneda: "USD", api: "https://api.dropi.ec", panel: "https://app.dropi.ec", prefijo: 200_000_000 },
  CL: { codigo: "CL", pais: "Chile", moneda: "CLP", api: "https://api.dropi.cl", panel: "https://app.dropi.cl", prefijo: 300_000_000 },
  CO: { codigo: "CO", pais: "Colombia", moneda: "COP", api: "https://api.dropi.co", panel: "https://app.dropi.co", prefijo: 400_000_000 },
  PE: { codigo: "PE", pais: "Perú", moneda: "PEN", api: "https://api.dropi.pe", panel: "https://app.dropi.pe", prefijo: 500_000_000 },
};

export const tokenDe = (c: PaisDropi) => (Deno.env.get(`DROPI_${c.codigo}_TOKEN`) || "").trim();
export const espera = (ms: number) => new Promise((s) => setTimeout(s, ms));
export const num = (v: unknown) => { const n = Number(v); return v == null || v === "" || isNaN(n) ? null : n; };
export const fecha = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) && !isNaN(Date.parse(v)) ? v : null);
const dias = (a?: string | null, b?: string | null) => { if (!a || !b) return null; const d = (Date.parse(b) - Date.parse(a)) / 864e5; return isNaN(d) ? null : Math.max(0, Math.floor(d)); };
export const limpio = (s: unknown) => String(s ?? "").toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[_-]/g, " ").replace(/\s+/g, " ").trim();
const texto = (...v: unknown[]) => { for (const x of v) { if (typeof x === "string" && x.trim()) return x.trim(); if (x && typeof x === "object" && typeof (x as any).name === "string") return (x as any).name.trim(); } return null; };

// Llamada a la API de Dropi con reintentos (Dropi responde 429 "Too Many Attempts" con Retry-After).
export async function dropi(c: PaisDropi, ruta: string) {
  const token = tokenDe(c);
  if (!token) throw new Error(`Falta el secreto DROPI_${c.codigo}_TOKEN`);
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`${c.api}/integrations/${ruta}`, { headers: { Accept: "application/json", "dropi-integration-key": token } });
    if ((r.status === 429 || r.status === 503) && i < 3) { await espera(1000 * Math.min(30, Number(r.headers.get("Retry-After") || 5))); continue; }
    const t = await r.text();
    if (!r.ok) throw new Error(`Dropi ${c.codigo} ${r.status} en /${ruta.split("?")[0]}: ${t.slice(0, 200)}`);
    return t ? JSON.parse(t) : null;
  }
}

// Las respuestas de Dropi vienen como {objects: […]} o {data: […]} según la versión: se aceptan las dos.
export const filasDe = (r: any): any[] => Array.isArray(r) ? r : Array.isArray(r?.objects) ? r.objects : Array.isArray(r?.data) ? r.data : Array.isArray(r?.objects?.data) ? r.objects.data : [];
export const ordenDe = (r: any): any => r?.objects && !Array.isArray(r.objects) ? r.objects : r?.data && !Array.isArray(r.data) ? r.data : r;

// Estados oficiales de Dropi (y los de transportadora que Dropi copia) → estados del tablero.
// Lo que no se reconozca queda como "creada" y el texto original se guarda en estado_origen.
export function estadoGuia(estado: unknown) {
  const s = limpio(estado);
  if (!s) return "creada";
  if (/^PENDIENTE( CONFIRMACION)?$/.test(s)) return "pendiente";
  if (/CANCELAD|RECHAZAD|ANULAD/.test(s)) return "cancelada";
  if (/DEVOLU|DEVUELT|RETORN|INDEMNIZ|RETENCION|PROCESO FINALIZADO/.test(s)) return "devuelta";
  if (/NOVEDAD SOLUCIONADA|SOLUCIONADA EN MALLA/.test(s)) return "en_transito";
  if (/NOVEDAD|INCIDENCIA|INTENTO|REAGENDAD|NO ENTREGADO|RECLAMAR EN OFICINA|RECLAME EN OFICINA|SINIESTRO|INCAUTAD|INVESTIGACION/.test(s)) return "con_novedad";
  if (/ENTREGAD|ENTREGA EXITOSA|ENTREGA VERIFICADA|DESPACHO EFECTIVO/.test(s) && !/A TRANSPORTADORA|A CONEXIONES/.test(s)) return "entregada";
  if (/GUIA GENERADA|PREPARADO|EN BODEGA DROPI|RECOGIDO POR DROPI|RECIBIDO (POR DROPI|PAU)|GENERADA|ADMITID/.test(s)) return "creada";
  return "en_transito"; // ENTREGADO A TRANSPORTADORA, EN TRANSITO, EN REPARTO, EN DISTRIBUCION, BODEGA DESTINO…
}

// Traduce una orden de Dropi a filas de pedidos / guias / novedades / entregas_devoluciones.
// Los nombres de campo se toman con alternativas porque Dropi cambia la forma entre versiones; ?prueba=1 muestra los reales.
export function convertir(c: PaisDropi, o: any) {
  const idDropi = num(o.id ?? o.order_id);
  if (idDropi == null) return null;
  const estadoOriginal = texto(o.status, o.state_order, o.estado) || "";
  const est = estadoGuia(estadoOriginal);
  const creado = fecha(o.created_at) || fecha(o.createdAt);
  const cambio = fecha(o.updated_at) || fecha(o.updatedAt) || creado;
  const fila = { plataforma: "dropi", effi_id: c.prefijo + idDropi, pais: c.pais, moneda: c.moneda, origen_dato: "dropi_api" };
  const ciudad = texto(o.city, o.city?.name, o.ciudad, o.destination_city);
  const depto = texto(o.state, o.department, o.departamento, o.city?.department?.name);
  const transportadora = texto(o.distribution_company, o.shipping_company, o.distributionCompany, o.transportadora);
  const valor = num(o.total_order ?? o.total ?? o.price_total);
  const guiaNum = texto(o.shipping_guide, o.guide_number, o.guia, o.guide);
  const pedido_externo = `DROPI-${c.codigo}-${idDropi}`;
  const ped = { ...fila, pedido_externo, fecha_pedido: creado, departamento: depto, ciudad, valor, motivo: null,
    estado: est === "cancelada" ? "cancelado" : est === "pendiente" ? "recibido" : "confirmado" };
  let guia: any = null, ent: any = null, nov: any = null;
  if (guiaNum && est !== "pendiente") {
    // "DEVOLUCION EN TRANSITO" ya es devolución, pero la guía aún no llega: se cierra cuando Dropi la marque devuelta.
    const final = est === "entregada" || (est === "devuelta" && !/TRANSITO/.test(limpio(estadoOriginal))) ? cambio : null;
    const conRecaudo = /CON RECAUDO|CONTRA ?ENTREGA|COD/i.test(String(o.rate_type ?? o.payment_type ?? ""));
    guia = { ...fila, transportadora, numero_guia: guiaNum, pedido_externo, departamento: depto, ciudad, fecha_creacion: creado,
      estado: est, estado_origen: estadoOriginal, fecha_estado_final: final ? final.slice(0, 10) : null,
      flete: num(o.shipping_amount ?? o.shipping_price ?? o.flete), valor_recaudo: conRecaudo ? valor : null };
    if (est === "con_novedad")
      nov = { ...fila, numero_guia: guiaNum, fecha_novedad: cambio, motivo: texto(o.novelty, o.novedad, o.observation_novelty, estadoOriginal), estado_origen: estadoOriginal, resultado: "abierta" };
    if (final) ent = { ...fila, transportadora, numero_guia: guiaNum, ciudad, fecha_final: final,
      resultado: est === "entregada" ? "entregado" : "devuelto", dias_entrega: dias(creado, final), flete_ida: guia.flete };
  }
  const mov = { plataforma: "dropi", pais: c.pais, pedido_id: fila.effi_id, pedido_externo, numero_guia: guiaNum, transportadora, ciudad,
    estado: est === "pendiente" ? "recibido" : est, estado_original: estadoOriginal, ocurrio: cambio, detalle: nov?.motivo && nov.motivo !== estadoOriginal ? nov.motivo : null };
  return { ped, guia, ent, nov, mov, est, novedadSolucionada: /NOVEDAD SOLUCIONADA/.test(limpio(estadoOriginal)) };
}

async function rest(metodo: string, ruta: string, cuerpo: unknown, prefer = "return=minimal") {
  const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/${ruta}`, { method: metodo, body: JSON.stringify(cuerpo),
    headers: { "Content-Type": "application/json", apikey: sk, Authorization: `Bearer ${sk}`, Prefer: prefer } });
  if (!r.ok) throw new Error(`${ruta.split("?")[0]} ${r.status}: ${(await r.text()).slice(0, 300)}`);
}
const guardar = async (tabla: string, filas: unknown[]) => { for (let i = 0; i < filas.length; i += 500)
  await rest("POST", `${tabla}?on_conflict=plataforma,effi_id`, filas.slice(i, i + 500), "resolution=merge-duplicates,return=minimal"); };

// Guarda un lote de órdenes ya convertidas y deja un movimiento por cada cambio de estado
// (la huella del movimiento usa la fecha de actualización de Dropi, así que repetir la sincronización no duplica).
export async function guardarOrdenes(convertidas: NonNullable<ReturnType<typeof convertir>>[], evento: string) {
  const P = convertidas.map((x) => x.ped), G = convertidas.flatMap((x) => x.guia ? [x.guia] : []),
    E = convertidas.flatMap((x) => x.ent ? [x.ent] : []), N = convertidas.flatMap((x) => x.nov ? [x.nov] : []);
  await guardar("pedidos", P); await guardar("guias", G); await guardar("novedades", N); await guardar("entregas_devoluciones", E);
  for (const x of convertidas) {
    // La novedad se cierra sola cuando Dropi la marca solucionada o la guía termina (entregada o devuelta).
    if (x.novedadSolucionada || x.ent)
      await rest("PATCH", `novedades?plataforma=eq.dropi&effi_id=eq.${x.ped.effi_id}&resultado=eq.abierta`,
        { resultado: x.est === "devuelta" ? "no_solucionada" : "solucionada", fecha_cierre: x.mov.ocurrio }).catch(() => {});
    await registrarMovimiento({ ...x.mov, evento });
  }
  return { pedidos: P.length, guias: G.length, novedades: N.length, entregas_devoluciones: E.length };
}

// Historial de avisos recibidos (misma tabla que usan Drop y Mastershop).
export async function registrarAviso(pais: string, aviso: unknown, error: string | null) {
  try { await rest("POST", "avisos_entrantes", [{ plataforma: "dropi", tipo_evento: String((aviso as any)?.event ?? (aviso as any)?.type ?? "cambio_estado"),
    cuerpo: { pais, aviso: sinDatosPersonales(aviso) }, procesado: !error, error }]); }
  catch (e) { console.error("dropi historial", String((e as Error).message)); }
}

// Quita nombre, teléfono, documento, correo y dirección antes de guardar el aviso en el historial.
const PERSONALES = /name|nombre|surname|apellido|phone|telefono|celular|dni|document|identif|cedula|email|correo|dir$|direccion|address|neighborhood|barrio/i;
// En objetos internos (transportadora, producto, ciudad…) "name" es el nombre de esa cosa y se conserva.
export function sinDatosPersonales(v: unknown, interno = false): unknown {
  if (Array.isArray(v)) return v.map((x) => sinDatosPersonales(x, interno));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v as Record<string, unknown>)
    .filter(([k]) => (interno && k === "name") || !PERSONALES.test(k) || /company|distribution|shop|product|city|state/i.test(k))
    .map(([k, x]) => [k, sinDatosPersonales(x, interno || /company|distribution|shop|product|city|state|department|warehouse/i.test(k))]));
  return v;
}
