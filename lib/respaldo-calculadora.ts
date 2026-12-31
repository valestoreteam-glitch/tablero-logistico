// Productos de la calculadora de rentabilidad: viven en el navegador, en la misma clave que usa la calculadora.
export const CLAVE_CALCULADORA = "calc-publica-v2";
const TIPO = "respaldo-calculadora";

type Oferta = { unid: number; precio: number; mix: number };
type Producto = { id: string; nombre: string; ofertas: Oferta[]; [campo: string]: unknown };
type Preset = Record<string, number>;
export type Estado = { items: Producto[]; activo: string | null; presets?: Record<string, Preset>; [campo: string]: unknown };

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const PLATAFORMAS = ["mastershop", "effi", "drop", "dropi", "dropanas", "propio"];
const PROHIBIDAS = new Set(["__proto__", "constructor", "prototype"]);

function numeros(x: Record<string, unknown>): Preset {
  return Object.fromEntries(Object.entries(x).filter(([k, v]) => !PROHIBIDAS.has(k) && typeof v === "number" && Number.isFinite(v))) as Preset;
}

/** La calculadora escribe `id` e `img` directo en la página: del archivo solo se acepta lo que ella misma guarda. */
function limpiar(x: unknown): Producto | null {
  if (!esObjeto(x) || typeof x.nombre !== "string" || !Array.isArray(x.ofertas) || x.ofertas.length === 0) return null;
  const p: Producto = { ...numeros(x), id: String(x.id ?? "").replace(/[^\w-]/g, "") || "p", nombre: x.nombre, ofertas: [] };
  p.ofertas = x.ofertas.filter(esObjeto).map((o) => ({ unid: Number(o.unid) || 1, precio: Number(o.precio) || 0, mix: Number(o.mix) || 0 }));
  if (p.ofertas.length === 0) return null;
  while (p.ofertas.length < 3) p.ofertas.push({ unid: p.ofertas.length + 1, precio: 0, mix: 0 });
  for (const k of ["pais", "cap", "pmon", "fmon"]) if (typeof x[k] === "string" && /^[A-Z]{2,3}$/.test(x[k])) p[k] = x[k];
  if (typeof x.plataforma === "string" && PLATAFORMAS.includes(x.plataforma)) p.plataforma = x.plataforma;
  if (esObjeto(x.costosPlat)) {
    const porPlataforma = x.costosPlat;
    const costos = PLATAFORMAS.flatMap((k) => (esObjeto(porPlataforma[k]) ? [[k, numeros(porPlataforma[k])]] : []));
    if (costos.length) p.costosPlat = Object.fromEntries(costos);
  }
  if (typeof x.img === "string" && /^data:image\/[\w.+-]+;base64,[A-Za-z0-9+/=]+$/.test(x.img)) p.img = x.img;
  return p;
}

function huella(p: Producto): string {
  const campos = Object.entries(p).filter(([k]) => k !== "id").sort(([a], [b]) => (a < b ? -1 : 1));
  let h = 5381;
  for (const c of JSON.stringify(campos)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

export function leerRespaldo(texto: string): Estado {
  let x: unknown;
  try {
    x = JSON.parse(texto);
  } catch {
    throw new Error("Eso no es un respaldo de la calculadora, o está incompleto.");
  }
  const datos = esObjeto(x) && x.tipo === TIPO ? x.datos : x;
  if (!esObjeto(datos) || !Array.isArray(datos.items)) throw new Error("Eso no es un respaldo de la calculadora.");
  const items = datos.items.map(limpiar);
  if (items.length === 0) throw new Error("El respaldo no trae productos.");
  const malos = items.filter((p) => !p).length;
  if (malos) throw new Error(`${malos} de ${items.length} productos del respaldo no se pueden leer. No se cambió nada.`);
  const presets: Record<string, Preset> = {};
  if (esObjeto(datos.presets)) for (const [k, v] of Object.entries(datos.presets)) if (/^[A-Z]{2}(:(mastershop|effi|drop|dropi|dropanas))?$/.test(k) && esObjeto(v)) presets[k] = numeros(v);
  return {
    ...numeros(datos),
    moneda: typeof datos.moneda === "string" && /^[A-Z]{3}$/.test(datos.moneda) ? datos.moneda : "COP",
    items: items as Producto[],
    activo: typeof datos.activo === "string" ? datos.activo.replace(/[^\w-]/g, "") : null,
    presets,
  };
}

// Ajustes que la calculadora aplica una sola vez a todo lo guardado. Si un lado los tiene y el otro no, unirlos
// dejaría productos sin ajustar o ajustados dos veces: se pide actualizar el lado atrasado.
const MARCAS = ["b10", "b11", "b12"];

/** Une sin reemplazar ni borrar: lo que ya estaba queda igual y lo traído se agrega. Traer dos veces el mismo respaldo no duplica. */
export function unir(actual: Estado | null, traido: Estado): { estado: Estado; agregados: number; repetidos: number; costosConservados: string[] } {
  const base = actual?.items?.length ? actual : null;
  if (base) {
    const falta = (e: Estado) => MARCAS.some((m) => !e[m] && (base[m] || traido[m]));
    if (falta(traido)) throw new Error("El respaldo es de una versión anterior de la calculadora. Abra la otra calculadora, cambie cualquier dato para que se actualice y descargue el respaldo otra vez.");
    if (falta(base)) throw new Error("Falta actualizar lo guardado aquí. Cambie cualquier dato en esta calculadora y vuelva a traer el respaldo.");
  }
  const items = base ? [...base.items] : [];
  const ids = new Set(items.map((p) => p.id));
  const huellas = new Set(items.map(huella));
  let agregados = 0;
  let repetidos = 0;
  for (const p of traido.items) {
    const h = huella(p);
    const otro = `${p.id}-r${h}`;
    if (huellas.has(h) || ids.has(otro)) {
      repetidos += 1;
      continue;
    }
    const nuevo = ids.has(p.id) ? { ...p, id: otro, nombre: `${p.nombre} (traído)` } : p;
    items.push(nuevo);
    ids.add(nuevo.id);
    huellas.add(h);
    agregados += 1;
  }
  const propios = base?.presets ?? {};
  const presets = { ...(traido.presets ?? {}), ...propios };
  const costosConservados = Object.keys(traido.presets ?? {}).filter((k) => propios[k] && JSON.stringify(propios[k]) !== JSON.stringify(traido.presets?.[k]));
  return { estado: { ...(base ?? traido), items, presets }, agregados, repetidos, costosConservados };
}

export function leerGuardado(): Estado | null {
  const t = localStorage.getItem(CLAVE_CALCULADORA);
  if (!t) return null;
  let x: unknown;
  try {
    x = JSON.parse(t);
  } catch {
    x = null; // está dañado: no se debe escribir encima
  }
  if (!esObjeto(x) || !Array.isArray(x.items)) throw new Error("Los productos guardados en este navegador no se pueden leer.");
  return x as Estado;
}

export function textoRespaldo(estado: Estado): string {
  return JSON.stringify({ tipo: TIPO, version: 1, fecha: new Date().toISOString(), datos: estado });
}
