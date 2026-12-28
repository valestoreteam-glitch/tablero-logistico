import cobertura from "@/data/cobertura.json";
import { COMUNAS_CL, CONDICIONES_CL, colorEntregaCL, entregaCL, lineaCL, pct, TRANSPORTADORAS_CL, type ComunaCL } from "@/lib/chile";
import { sinTilde } from "@/lib/formato";

export type Tile = {
  id: string;
  nombre: string;
  dep: string;
  grupo: string;
  trs: string[];
  lineas: [string, string][];
  tiempos?: ([number, number] | null)[];
  cl?: ComunaCL;
};

export type Grupo = { k: string; n: string; c: string };

const FORZA = "Forza";
const CAEX = "Cargo Expreso (CAEX)";
export const TRANSPORTADORAS_CR = ["Moovin", "WYN (Wyn Mail America)", "Correos Costa Rica", "Puerta a Puerta", "Red Logistic"];
const ZONAS_NI = ["Occidente", "Sur Oriente", "Centro", "Norte Central", "Norte", "Dept. Managua"];

function parseGtHn(txt: string, deps: string[], pref: string): Tile[] {
  return txt.split(";").filter(Boolean).map((l, i) => {
    const [n, d, f, c] = l.split("|");
    const nf = Number(f);
    const nc = Number(c);
    const trs: string[] = [];
    if (nf > 0) trs.push(FORZA);
    if (nc > 0) trs.push(CAEX);
    const dep = deps[Number(d)] || "sin departamento en la base";
    return {
      id: `${pref}${i}`,
      nombre: n,
      dep,
      grupo: nf > 0 && nc > 0 ? "ambas" : nf > 0 ? "forza" : nc > 0 ? "caex" : "ninguna",
      trs,
      lineas: [
        ["Departamento", dep],
        ["Poblados con cobertura de Forza", String(nf)],
        ["Poblados con cobertura de Cargo Expreso", String(nc)],
      ],
    };
  });
}

function parsePe(): Tile[] {
  return cobertura.TXT_PE.split(";").filter(Boolean).map((l, i) => {
    const [n, d, sh, hrs] = l.split("|");
    const trs = ["Shalom"];
    const lineas: [string, string][] = [
      ["Departamento", cobertura.DEP_PE[Number(d)]],
      ["Agencias Shalom (retiro en oficina)", sh],
    ];
    if (hrs) {
      trs.push("Swayp");
      lineas.push(["Swayp", `contra entrega en ${hrs} horas (aviso del 2 de diciembre de 2026)`]);
    }
    return { id: `pe${i}`, nombre: n, dep: cobertura.DEP_PE[Number(d)], grupo: hrs ? "swayp" : "shalom", trs, lineas };
  });
}

function parseNi(): Tile[] {
  return cobertura.TXT_NI.split(";").filter(Boolean).map((l, i) => {
    const [n, d, z, r] = l.split("|");
    return {
      id: `ni${i}`,
      nombre: n,
      dep: cobertura.DEP_NI[Number(d)],
      grupo: r,
      trs: ["Drop / Boxful"],
      lineas: [
        ["Departamento", cobertura.DEP_NI[Number(d)]],
        ["Zona", ZONAS_NI[Number(z)] ?? "sin zona"],
        ["Ruta", `Primaria ${r}`],
        ["Tarifa", "US$ 4,50"],
        ["Tiempo", "24 horas (Excel de Boxful)"],
      ],
    };
  });
}

function parseCr(): Tile[] {
  return cobertura.TXT_CR.split(";").filter(Boolean).map((l, i) => {
    const [n, d, k, z, cols] = l.split("|");
    const tiempos = (cols ?? "").split(",").map((c) => {
      if (!c) return null;
      const [a, b] = c.split(":");
      return [Number(a), Number(b)] as [number, number];
    });
    const trs = TRANSPORTADORAS_CR.filter((_, j) => tiempos[j] != null);
    return {
      id: `cr${i}`,
      nombre: n,
      dep: cobertura.DEP_CR[Number(d)],
      grupo: "cr",
      trs,
      tiempos,
      lineas: [
        ["Provincia", cobertura.DEP_CR[Number(d)]],
        ["Distritos del cantón", k],
        ["Zona del mapa", z === "G" ? "Gran Área Metropolitana" : z === "R" ? "Rural" : "sin dato"],
      ],
    };
  });
}

function parseCl(): Tile[] {
  return COMUNAS_CL.map((c, i) => ({
    id: `cl${i}`,
    nombre: c.comuna,
    dep: c.region,
    grupo: "cl",
    trs: TRANSPORTADORAS_CL.filter((_, j) => c.cobertura[j] !== "N"),
    lineas: [["Región", c.region], ...TRANSPORTADORAS_CL.map((t, j): [string, string] => [t, lineaCL(c, j)])],
    cl: c,
  }));
}

/** % entregado que se muestra en la baldosa de una comuna de Chile. */
export function entregaTile(t: Tile, tr: string): number | null {
  return t.cl ? entregaCL(t.cl, tr) : null;
}

export const TILES: Record<string, Tile[]> = {
  Guatemala: parseGtHn(cobertura.TXT_GT, cobertura.DEP_GT, "gt"),
  Honduras: parseGtHn(cobertura.TXT_HN, cobertura.DEP_HN, "hn"),
  Perú: parsePe(),
  Nicaragua: parseNi(),
  "Costa Rica": parseCr(),
  Chile: parseCl(),
};

export const REGISTROS: Record<string, number> = {
  Guatemala: 379,
  Honduras: 415,
  Perú: 118,
  Nicaragua: 74,
  "Costa Rica": 84,
  Chile: COMUNAS_CL.length,
};

export const GRUPOS: Record<string, Grupo[]> = {
  Guatemala: [
    { k: "ambas", n: "Forza y Cargo Expreso", c: "#a78bfa" },
    { k: "forza", n: "Solo Forza", c: "#38bdf8" },
    { k: "caex", n: "Solo Cargo Expreso", c: "#fb923c" },
  ],
  Honduras: [
    { k: "ambas", n: "Forza y Cargo Expreso", c: "#a78bfa" },
    { k: "forza", n: "Solo Forza", c: "#38bdf8" },
    { k: "caex", n: "Solo Cargo Expreso", c: "#fb923c" },
    { k: "ninguna", n: "Sin cobertura de Forza ni Cargo Expreso en la base", c: "#64748b" },
  ],
  Perú: [
    { k: "swayp", n: "Swayp 24 h y Shalom", c: "#fb923c" },
    { k: "shalom", n: "Solo agencia Shalom", c: "#22d3ee" },
  ],
  Nicaragua: [
    { k: "A", n: "Ruta primaria A", c: "#f472b6" },
    { k: "B", n: "Ruta primaria B", c: "#38bdf8" },
  ],
  "Costa Rica": [
    { k: "ok", n: "5 días o menos", c: "#34d399" },
    { k: "alerta", n: "Más de 5 y hasta 7 días", c: "#fbbf24" },
    { k: "fuera", n: "Más de 7 días", c: "#fb7185" },
    { k: "sin", n: "Sin entregas en el período", c: "#64748b" },
  ],
  Chile: [
    { k: "verde", n: "76 % entregado o más", c: "#34d399" },
    { k: "amarillo", n: "De 71 % a 76 % entregado", c: "#fbbf24" },
    { k: "rojo", n: "71 % entregado o menos", c: "#fb7185" },
    { k: "pendiente", n: "Llega, sin dato de entregas", c: "#94a3b8" },
    { k: "sin", n: "Sin cobertura", c: "#475569" },
  ],
};

export function diasTile(t: Tile, tr: string): number | null {
  if (!t.tiempos) return null;
  let s = 0;
  let n = 0;
  t.tiempos.forEach((x, j) => {
    if (x && (tr === "Todas" || TRANSPORTADORAS_CR[j] === tr)) {
      s += x[0] * x[1];
      n += x[1];
    }
  });
  return n > 0 ? s / n : null;
}

export function grupoTile(pais: string, t: Tile, tr: string): string {
  if (t.cl) return t.trs.length === 0 || (tr !== "Todas" && !t.trs.includes(tr)) ? "sin" : colorEntregaCL(entregaCL(t.cl, tr));
  if (pais !== "Costa Rica") return t.grupo;
  const d = diasTile(t, tr);
  return d === null ? "sin" : d <= 5 ? "ok" : d <= 7 ? "alerta" : "fuera";
}

export function diasCR(tr: string): { dias: number; n: number } | null {
  let s = 0;
  let n = 0;
  for (const t of TILES["Costa Rica"]) {
    (t.tiempos ?? []).forEach((x, j) => {
      if (x && (tr === "Todas" || TRANSPORTADORAS_CR[j] === tr)) {
        s += x[0] * x[1];
        n += x[1];
      }
    });
  }
  return n > 0 ? { dias: s / n, n } : null;
}

export function filtrarTiles(pais: string, tr: string, grupo: string, busca: string): Tile[] {
  const tiles = TILES[pais] ?? [];
  const q = sinTilde(busca.trim());
  return tiles.filter((x) => {
    if (tr !== "Todas" && !x.trs.includes(tr)) return false;
    if (grupo !== "todos" && grupoTile(pais, x, tr) !== grupo) return false;
    if (q && !sinTilde(`${x.nombre} ${x.dep}`).includes(q)) return false;
    return true;
  });
}

export const PROMESAS: Record<string, { tr: string; txt: string; items: [string, number][] }[]> = {
  Guatemala: [
    { tr: FORZA, txt: "Tiempo que promete Forza por poblado (base de cobertura, no es tiempo medido)", items: [["24 a 48 horas", 1643], ["3 a 5 días", 468], ["Siguiente día", 232], ["8 a 48 horas", 97], ["36 a 48 horas", 15]] },
    { tr: CAEX, txt: "Días que promete Cargo Expreso por poblado (base de cobertura, no es tiempo medido)", items: [["1 a 2 días", 2541], ["1 a 3 días", 229], ["3 a 4 días", 176], ["2 a 3 días", 53], ["2 a 4 días", 43], ["1 a 6 días", 20]] },
  ],
  Honduras: [
    { tr: FORZA, txt: "Días que promete Forza por poblado (base de cobertura, no es tiempo medido)", items: [["1 día", 754], ["2 días", 303], ["3 días", 138]] },
    { tr: CAEX, txt: "Días que promete Cargo Expreso por poblado con cobertura (base de cobertura, no es tiempo medido)", items: [["1 día", 894]] },
  ],
};

export const PROMESA_TXT: Record<string, [string, string][]> = {
  Colombia: [
    ["Meta oficial", "5 días o menos; alerta si pasa de 7. El real del historial Effi es 6,3 días."],
    ["Mismo día", "Solo Unmerco con corte y proveedores de Bogotá y Medellín que confirmen."],
  ],
  Nicaragua: [
    ["Managua", "24 horas, según el dueño (2 de diciembre de 2026)."],
    ["Foráneos", "48 a 72 horas como máximo, según el dueño."],
    ["Excel de Boxful", "24 horas en los 74 destinos de rutas primarias. El documento comercial habla de rutas secundarias a 48 horas y terciarias a 72 horas, sin listar destinos."],
  ],
  Perú: [
    ["Swayp", "Contra entrega en 24 horas en 7 ciudades (aviso del 2 de diciembre de 2026)."],
    ["Alidriver", "Tiempos pendientes de datos."],
    ["Shalom", "Retiro en oficina; tiempos no documentados."],
  ],
  "Costa Rica": [
    ["Mapa de tiempos", "Promedio en días por cantón al 20 de noviembre de 2026, de la creación en el sistema a entregado. No hay tiempo por distrito. Un cantón sin entregas no afirma que no lleguen: solo que no hay promedio en el período."],
  ],
  Chile: [
    ["Blue Express, Starken, Veloces y Wiilog", "Tiempos por comuna pendientes: la matriz de tránsito de Dropi no está en la carpeta. Se confirman en el cotizador."],
    ["Fiestas", "Dropi suma 1 día al tránsito en Fiestas Patrias, Navidad y Año Nuevo."],
  ],
  Ecuador: [["Gintracom, Servientrega y Laarcourier", "Tiempos pendientes: falta la cobertura real."]],
  "República Dominicana": [["Gintracom", "Tiempos pendientes: falta la cobertura real."]],
  Guatemala: [["Meta oficial", "5 días o menos. Los tiempos de las barras son lo que promete cada transportadora, no lo medido."]],
  Honduras: [["Meta oficial", "5 días o menos. Los tiempos de las barras son lo que promete cada transportadora, no lo medido."]],
};

export function infoTransportadora(pais: string, n: string): string[] {
  const tl = TILES[pais] ?? [];
  const nCiu = tl.filter((x) => x.trs.includes(n)).length;
  if (pais === "Guatemala" || (pais === "Honduras" && (n === FORZA || n === CAEX))) {
    const i = n === FORZA ? 1 : 2;
    const poblados = tl.filter((x) => x.trs.includes(n)).reduce((a, x) => a + Number(x.lineas[i][1]), 0);
    return [`${nCiu} de ${tl.length} ciudades con cobertura documentada`, `${poblados.toLocaleString("es-CO")} poblados con cobertura`];
  }
  if (pais === "Honduras" && n === "Moovin") return ["12 rutas en la base (cobertura por ruta, no por municipio)", "Calendario: lunes a sábado"];
  if (pais === "Honduras" && n === "Urbanbox") return ["402 colonias listadas: 252 con llegada y 150 sin llegada", "La base no trae departamento ni municipio, solo colonia"];
  if (pais === "Perú" && n === "Swayp") return [`${nCiu} ciudades con contra entrega en 24 horas (aviso del 2 de diciembre de 2026)`, tl.filter((x) => x.trs.includes("Swayp")).map((x) => x.nombre).join(", "), "Falta la cobertura de Swayp en Lima"];
  if (pais === "Perú" && n === "Alidriver") return ["119 polígonos de cobertura en el archivo", "Tiempos de Alidriver: pendientes"];
  if (pais === "Perú" && n === "Shalom") {
    const agencias = tl.reduce((a, x) => a + Number(x.lineas[1][1]), 0);
    return [`${agencias.toLocaleString("es-CO")} agencias en ${tl.length} ciudades (retiro en oficina)`, "Recaudo en Shalom: pendiente"];
  }
  if (pais === "Nicaragua") {
    return [
      `${tl.length} destinos de rutas primarias (${tl.filter((x) => x.grupo === "A").length} en A y ${tl.filter((x) => x.grupo === "B").length} en B)`,
      "24 horas en todos según el Excel; el dueño indicó Managua 24 horas y foráneos 48 a 72 horas como máximo",
      "US$ 4,50 hasta 5 kg; comisión de contra entrega 4 %",
      "El documento comercial del proveedor dice 75 % de efectividad y 20 % de devolución: es cifra del proveedor, no medición de la tienda",
    ];
  }
  if (pais === "Costa Rica") {
    const j = TRANSPORTADORAS_CR.indexOf(n);
    const con = tl.filter((x) => x.tiempos && x.tiempos[j] != null);
    const d = diasCR(n);
    const lineas = [`${con.length} de ${tl.length} cantones con entregas en el mapa`, d ? `${d.dias.toFixed(1).replace(".", ",")} días promedio (${Math.round(d.n).toLocaleString("es-CO")} entregas, mapa al 20 de noviembre de 2026)` : "Sin entregas en el mapa"];
    lineas.push(j < 2 ? "Cobertura en todos los distritos válidos (491), confirmado por el dueño el 2 de diciembre de 2026" : "Solo tiempos por cantón: sin cobertura por distrito");
    return lineas;
  }
  if (pais === "Chile") {
    const v = tl.filter((x) => x.trs.includes(n)).map((x) => entregaTile(x, n)).filter((x): x is number => x !== null);
    return [
      `Llega a ${nCiu} de ${tl.length} comunas`,
      v.length ? `${pct(v.reduce((a, x) => a + x, 0) / v.length)} entregado en promedio de ${v.length} comunas (semáforo de Dropi, jul 2026; promedio simple, sin peso por volumen)` : "Sin dato de entregas en el semáforo de Dropi",
      ...(CONDICIONES_CL[n] ?? []),
    ];
  }
  if (pais === "Ecuador" || pais === "República Dominicana") return ["Transportadora válida del catálogo de Effi (se trabaja solo con Effi)", "Cobertura real: pendiente de datos"];
  return ["Sin datos de cobertura cargados"];
}
