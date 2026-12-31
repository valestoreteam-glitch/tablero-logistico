export type Est = "verde" | "amarillo" | "rojo" | "pendiente";

export type Pais = {
  nombre: string;
  bandera: string;
  moneda: string;
  plataforma: string;
  transp: string[];
  pendTransp?: boolean;
  estado: string;
  falta: string;
  fuenteTr: string;
  corte: string;
  anticipo: string;
  mismoDia: string;
  bodegas: string;
  direcciones?: string;
};

const SIN_CORTE = "Sin corte definido: por ahora las horas de corte existen solo en Colombia, en las bodegas de Unmerco.";
const SIN_ANTICIPO = "No hay anticipo: el de 10.000 pesos colombianos aplica solo en Colombia.";
const SIN_MISMO_DIA = "No se promete salida ni entrega el mismo día: no hay corte definido. Rige la meta de 5 días o menos.";
const SIN_BODEGAS = "Bodegas Unmerco documentadas: ninguna. Pendiente de confirmar con el dueño.";

export const PAISES: Pais[] = [
  {
    nombre: "Colombia",
    bandera: "🇨🇴",
    moneda: "COP",
    plataforma: "Mastershop, Effi y Dropi",
    transp: ["Envía", "Interrapidísimo", "Coordinadora", "Domina", "Servientrega", "TCC", "99 Minutos", "Swayp", "Packing to go"],
    estado: "Con historial de guías y semáforo de ciudades",
    falta: "Recaudo, cancelaciones antes del envío y novedades resueltas se llenan con la operación en vivo. El despacho de respaldo es solo del 1 al 5 de marzo de 2026.",
    fuenteTr: "Historial Effi (875 guías) y archivo de ruteo mixto",
    corte: "Horas de corte de las bodegas de Unmerco.",
    anticipo: "10.000 pesos colombianos antes de crear la guía de un pedido a oficina.",
    mismoDia: "Solo Unmerco con corte, y proveedores de Bogotá y Medellín que ese día confirmen que despachan a tiempo.",
    bodegas: "46 bodegas Unmerco (115 poblados cubiertos), plataforma Mastershop, transportadora Swayp.",
  },
  {
    nombre: "Guatemala",
    bandera: "🇬🇹",
    moneda: "Q",
    plataforma: "Effi, Dropi y Drop",
    transp: ["Forza", "Cargo Expreso (CAEX)"],
    estado: "Cobertura cargada; ventas de Unmerco",
    falta: "Banderas de Forza y Cargo Expreso; el catálogo de Effi solo trae Cargo Expreso; recaudo en agencias; diccionarios de novedades.",
    fuenteTr: "Protocolos de Guatemala, guía del país y bases de cobertura de Forza y Cargo Expreso",
    corte: SIN_CORTE,
    anticipo: SIN_ANTICIPO,
    mismoDia: SIN_MISMO_DIA,
    bodegas: "El plan de junio de 2026 anota 1.667 unidades (Gintracom) y 758 (Boxfull). No es un recuento de hoy.",
    direcciones: "departamento, municipio y poblado (base de cobertura).",
  },
  {
    nombre: "Honduras",
    bandera: "🇭🇳",
    moneda: "L",
    plataforma: "Drop",
    transp: ["Forza", "Cargo Expreso (CAEX)", "Moovin", "Urbanbox"],
    estado: "Cobertura cargada; sin guías",
    falta: "Departamento y municipio de Urbanbox; transportadora para retiro en oficina; diccionarios de novedades.",
    fuenteTr: "Bases de cobertura de Forza, Cargo Expreso, Moovin y Urbanbox",
    corte: SIN_CORTE,
    anticipo: SIN_ANTICIPO,
    mismoDia: SIN_MISMO_DIA,
    bodegas: SIN_BODEGAS,
    direcciones: "departamento, municipio y poblado (base de cobertura).",
  },
  {
    nombre: "Nicaragua",
    bandera: "🇳🇮",
    moneda: "C$",
    plataforma: "Drop",
    transp: ["Drop / Boxful"],
    estado: "Cobertura parcial (74 destinos); sin guías",
    falta: "Rutas secundarias y terciarias; versión de tiempos; aliados sin cobertura; si existe retiro en oficina.",
    fuenteTr: "Reglas y cobertura de Drop / Boxful Nicaragua",
    corte: SIN_CORTE,
    anticipo: SIN_ANTICIPO,
    mismoDia: SIN_MISMO_DIA,
    bodegas: SIN_BODEGAS,
    direcciones: "barrio, colonia o comarca, descripción física, referencia en cuadras o metros, municipio y departamento.",
  },
  {
    nombre: "Costa Rica",
    bandera: "🇨🇷",
    moneda: "₡",
    plataforma: "Effi y Drop",
    transp: ["Moovin", "WYN (Wyn Mail America)", "Correos Costa Rica", "Puerta a Puerta", "Red Logistic"],
    estado: "Cobertura y tiempos por cantón; ventas de Unmerco",
    falta: "Al montar en Effi el catálogo trae Moovin y Red Logistic, no WYN; cobertura por distrito de Correos y Puerta a Puerta; oficinas de las demás (Red Logistic ya tiene 3); diccionarios de novedades.",
    fuenteTr: "Guía de Costa Rica, coberturas de Moovin y WYN, y mapa de tiempos",
    corte: SIN_CORTE,
    anticipo: SIN_ANTICIPO,
    mismoDia: SIN_MISMO_DIA,
    bodegas: "El plan de junio de 2026 anota 1.029 unidades y 500 (Boxfull). No es un recuento de hoy.",
    direcciones: "provincia, cantón, distrito y código postal (491 distritos, 84 cantones, 7 provincias).",
  },
  {
    nombre: "Perú",
    bandera: "🇵🇪",
    moneda: "S/",
    plataforma: "Mastershop",
    transp: ["Swayp", "Alidriver", "Shalom"],
    estado: "Cobertura parcial; ventas de Unmerco",
    falta: "Cobertura de Swayp en Lima; tiempos de Alidriver; recaudo en Shalom; diccionarios de novedades.",
    fuenteTr: "Guía de Perú, cobertura de Swayp, polígonos de Alidriver y agencias Shalom",
    corte: SIN_CORTE,
    anticipo: SIN_ANTICIPO,
    mismoDia: SIN_MISMO_DIA,
    bodegas: "El plan de junio de 2026 anota 6.922 unidades. No es un recuento de hoy.",
    direcciones: "departamento, provincia y distrito (agencias Shalom).",
  },
  {
    nombre: "Ecuador",
    bandera: "🇪🇨",
    moneda: "dólar",
    plataforma: "Effi y Dropi",
    transp: ["Gintracom", "Servientrega (Ecuador)", "Laarcourier"],
    estado: "Effi y Dropi cargados, cada uno en su lado",
    falta: "Flete de Dropi por ciudad.",
    fuenteTr: "Matriz de cobertura de Effi (agosto de 2026) y carpeta pública de Dropi Ecuador (diciembre de 2026)",
    corte: SIN_CORTE,
    anticipo: SIN_ANTICIPO,
    mismoDia: SIN_MISMO_DIA,
    bodegas: "El plan de junio de 2026 anota 8.168 unidades. El tablero de ventas habla de unas 10.000: se dejan las dos cifras. No es un recuento de hoy.",
  },
  {
    nombre: "República Dominicana",
    bandera: "🇩🇴",
    moneda: "RD$",
    plataforma: "Effi",
    transp: ["Gintracom"],
    estado: "Cobertura, tarifas y zonas de alto riesgo de Gintracom cargadas; ventas de Unmerco",
    falta: "Diccionario de novedades de Gintracom y confirmar cuánto cobra Effi por girar a un banco de otro país.",
    fuenteTr: "Matriz de cobertura de Effi (27 ene 2026) y propuesta comercial de Efficommerce (12 jun 2026)",
    corte: SIN_CORTE,
    anticipo: SIN_ANTICIPO,
    mismoDia: SIN_MISMO_DIA,
    bodegas: "El plan de junio de 2026 anota 1.355 unidades. No es un recuento de hoy.",
    direcciones: "calle y número, sector o ensanche, ciudad y provincia (base de cobertura).",
  },
  {
    nombre: "Venezuela",
    bandera: "🇻🇪",
    moneda: "dólares y bolívares (Bs), a la tasa del BCV del día",
    plataforma: "DroPanas",
    transp: [],
    pendTransp: true,
    estado: "DroPanas reparte con Pídelo, Punto, Tealca, ZOOM y MRW",
    falta: "Lista de ciudades con cobertura, oficinas y diccionarios de novedades.",
    fuenteTr: "Sin fuente: no hay transportadoras cargadas",
    corte: SIN_CORTE,
    anticipo: SIN_ANTICIPO,
    mismoDia: SIN_MISMO_DIA,
    bodegas: "El plan de junio de 2026 anota 487 unidades. No es un recuento de hoy.",
  },
  {
    nombre: "Chile",
    bandera: "🇨🇱",
    moneda: "CLP",
    plataforma: "Dropi",
    transp: ["Blue Express", "Starken", "Veloces", "Wiilog"],
    estado: "Cobertura, semáforo y novedades de Dropi cargados; ventas de Unmerco",
    falta: "Flete por zona, costo de retirar el dinero, tiempos por comuna y token de Dropi para ver pedidos en vivo.",
    fuenteTr: "Carpeta pública de transportadoras de Dropi Chile (28 dic 2026)",
    corte: SIN_CORTE,
    anticipo: SIN_ANTICIPO,
    mismoDia: SIN_MISMO_DIA,
    bodegas: "El plan de junio de 2026 anota 1.365 unidades. No es un recuento de hoy.",
    direcciones: "calle y número, departamento y torre, comuna y región (354 comunas de Dropi).",
  },
];

export const NOMBRES_PAIS = PAISES.map((p) => p.nombre);

export function paisPorNombre(nombre: string): Pais | undefined {
  return PAISES.find((p) => p.nombre === nombre);
}

export const COL: Record<Est, string> = {
  verde: "#34d399",
  amarillo: "#fbbf24",
  rojo: "#fb7185",
  pendiente: "#64748b",
};

export const NOMBRE_EST: Record<Est, string> = {
  verde: "Cumple la meta",
  amarillo: "En alerta",
  rojo: "Fuera de la meta",
  pendiente: "Pendiente de datos",
};

export const COLOR_TR: Record<string, string> = {
  Envía: "#fb7185",
  Interrapidísimo: "#fb923c",
  Coordinadora: "#38bdf8",
  Domina: "#c084fc",
  Servientrega: "#34d399",
  "99 Minutos": "#22d3ee",
  TCC: "#a3e635",
  Swayp: "#f97316",
  "Packing to go": "#e879f9",
  Forza: "#38bdf8",
  "Cargo Expreso (CAEX)": "#fb923c",
  Moovin: "#a78bfa",
  Urbanbox: "#2dd4bf",
  "Drop / Boxful": "#f472b6",
  "WYN (Wyn Mail America)": "#4ade80",
  "Correos Costa Rica": "#facc15",
  "Puerta a Puerta": "#22d3ee",
  "Red Logistic": "#fb7185",
  Alidriver: "#c084fc",
  Shalom: "#22d3ee",
  Gintracom: "#94a3b8",
  "Servientrega (Ecuador)": "#34d399",
  Laarcourier: "#38bdf8",
  "Blue Express": "#38bdf8",
  Starken: "#4ade80",
  Veloces: "#f472b6",
  Wiilog: "#a78bfa",
};

export const RUTEO_ES: Record<string, string> = {
  "COORDINADORA / ENVIA / TCC": "Coordinadora / Envía / TCC",
  INTERRAPIDISIMO: "Interrapidísimo",
  SWAYP: "Swayp",
  "PACKING TO GO": "Packing to go",
};

export const ACCION_ES: Record<string, string> = {
  "COD NORMAL": "Contra entrega normal",
  "PREPAGO OBLIGATORIO": "Prepago obligatorio",
  "COBRAR FLETE ANTICIPADO": "Cobrar flete anticipado",
  "ULTIMA MILLA - COD OK": "Última milla, contra entrega permitida",
};

export function textoRuteo(valor: string | null | undefined): string {
  if (!valor) return "Sin ruteo en el archivo";
  return RUTEO_ES[valor] ?? valor;
}

export function textoAccion(valor: string | null | undefined): string {
  if (!valor) return "Sin acción en el archivo";
  return ACCION_ES[valor] ?? valor;
}

export function colorDeTasa(v: number | null): Est {
  if (v === null || Number.isNaN(v)) return "pendiente";
  if (v < 24) return "verde";
  if (v < 29) return "amarillo";
  return "rojo";
}

/** Países con página propia ya publicada. Cada uno se agrega por aparte. */
export const PAGINA_PAIS: Record<string, string> = { Colombia: "/pais/colombia", Guatemala: "/pais/guatemala", Honduras: "/pais/honduras", Nicaragua: "/pais/nicaragua", "Costa Rica": "/pais/costa-rica", "Perú": "/pais/peru", Ecuador: "/pais/ecuador", "República Dominicana": "/pais/republica-dominicana", Chile: "/pais/chile", Venezuela: "/pais/venezuela" };
