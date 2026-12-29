// Lee una dirección de Chile escrita como llega del cliente y encuentra la comuna. Todo corre en el navegador: la dirección no se envía ni se guarda.
import { COMUNAS_CL, type ComunaCL } from "@/lib/chile";
import { sinTilde } from "@/lib/formato";

export type Lectura = {
  /** Comuna más probable; null si no se reconoce ninguna. */
  comuna: ComunaCL | null;
  /** Otras comunas posibles, para que la persona corrija con un clic. */
  otras: ComunaCL[];
  /** true: hay que confirmar la comuna antes de despachar. */
  dudosa: boolean;
  aviso: string;
  faltaNumero: boolean;
};

const limpio = (s: string) => sinTilde(s).replace(/['’`´]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

// Otras formas de escribir la misma comuna.
const ALIAS: Record<string, string[]> = {
  tiltil: ["til til"], llaillay: ["llay llay", "llayllay"], concon: ["con con"], coyhaique: ["coihaique"], paiguano: ["paihuano"], trehuaco: ["treguaco"],
  marchihue: ["marchigue"], "chol chol": ["cholchol"], santiago: ["stgo", "santiago centro"], "vina del mar": ["vina"], "cabo de hornos": ["puerto williams"], natales: ["puerto natales"], aysen: ["puerto aysen"],
  "placilla v del mar": ["placilla de penuelas"], "las nieves rancagu": ["las nieves"], "olivar alto": ["olivar"], "olivar bajo": ["olivar"],
  "san pedro de la paz": ["san pedro la paz"], "pedro aguirre cerda": ["pac"], "alto biobio": ["alto bio bio"],
};
const REGIONES: [string, string][] = [
  ["metropolitana de santiago", "Metropolitana de Santiago"], ["metropolitana", "Metropolitana de Santiago"], ["rm", "Metropolitana de Santiago"],
  ["bio bio", "Biobío"], ["libertador general bernardo ohiggins", "O'Higgins"], ["libertador bernardo ohiggins", "O'Higgins"], ["araucania", "La Araucanía"],
  ["magallanes y la antartica chilena", "Magallanes"], ["arica", "Arica y Parinacota"],
  ...[...new Set(COMUNAS_CL.map((c) => c.region))].map((r): [string, string] => [limpio(r), r]),
];
const NOMBRES = COMUNAS_CL.flatMap((c) => {
  const n = limpio(c.comuna);
  return [n, ...(ALIAS[n] ?? [])].map((nombre) => ({ nombre, c }));
});
const CALLE = /(?:^| )(?:av|avda|avenida|calle|cll|pasaje|psje|pje|camino|cam|ruta|paseo|diagonal|villa|poblacion|pob|condominio|edificio|sector|costanera|gran avenida|general|gral)(?: (?:de|del|la|las|los|el))*$/;

function distancia(a: string, b: string): number {
  let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const g = [i];
    for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    f = g;
  }
  return f[b.length];
}

export function leerDireccionCL(texto: string): Lectura {
  const sinTelefono = texto.replace(/(?:\+?\s*56[\s-]*)?\b9[\s-]*\d{4}[\s-]*\d{4}\b/g, " ");
  const faltaNumero = !/\d|\bs\/?n\b/i.test(sinTelefono);
  let region: string | null = null;
  const partes: string[] = [];
  for (const cruda of sinTelefono.split(/[,;\n|]|\s[-–]\s/)) {
    let p = limpio(cruda).replace(/^(?:ciudad|localidad|direccion|provincia)(?: de)? /, "").replace(/ chile$/, "").replace(/^\d{7} /, "").replace(/ \d{7}$/, "");
    // "Región de Valparaíso", "Región: Maule", "RM": es la región, no la comuna.
    const m = p.match(/(?:^| )(?:(?:\w+ )?region(?: del| de la| de los| de)?|r) (.+)$/) ?? p.match(/(?:^| )(rm|metropolitana)$/);
    const r = m && REGIONES.find(([n]) => m[1] === n || m[1].startsWith(`${n} `));
    if (m && r) { region = r[1]; p = p.slice(0, m.index).trim(); }
    if (p && p !== "chile") partes.push(p);
  }

  const puntos = new Map<ComunaCL, number>();
  const sumar = (c: ComunaCL, n: number) => puntos.set(c, Math.max(puntos.get(c) ?? 0, n));
  partes.forEach((p, i) => {
    const vistos = NOMBRES.flatMap(({ nombre, c }) => {
      const r: { a: number; b: number; c: ComunaCL }[] = [];
      for (let k = ` ${p} `.indexOf(` ${nombre} `); k >= 0; k = ` ${p} `.indexOf(` ${nombre} `, k + 1)) r.push({ a: k, b: k + nombre.length, c });
      return r;
    });
    for (const v of vistos) {
      // "San Pedro" dentro de "San Pedro de la Paz" no cuenta.
      if (vistos.some((o) => o !== v && o.a <= v.a && o.b >= v.b && o.b - o.a > v.b - v.a)) continue;
      const antes = p.slice(0, v.a).trim();
      // "Maipú Santiago": lo que sigue es solo otra comuna o la región.
      const resto = p.slice(v.b).trim();
      const despues = resto && (NOMBRES.some((x) => x.nombre === resto) || REGIONES.some(([r]) => r === resto)) ? "" : resto;
      let n = 15;
      if (/(?:^| )comuna(?: de)?$/.test(antes)) n = 100;
      else if (CALLE.test(antes) || /^(?:n |no |nro |numero |# )?\d/.test(despues)) n = 5;
      else if (!antes && !despues) n = 60;
      else if (!despues) n = /\d/.test(antes) ? 45 : 20;
      sumar(v.c, n + i);
    }
  });

  // Muchos ponen también la ciudad o la región ("Providencia, Santiago"): manda la comuna más precisa.
  const esCiudad = (c: ComunaCL) => ["santiago", "concepcion", "temuco"].includes(limpio(c.comuna)) || REGIONES.some(([n]) => n === limpio(c.comuna));
  for (const c of [...puntos.keys()]) {
    if (region && c.region !== region) puntos.set(c, (puntos.get(c) ?? 0) - 40);
    if ((puntos.get(c) ?? 0) < 100 && esCiudad(c)) {
      const regionDe = REGIONES.find(([n]) => n === limpio(c.comuna))?.[1] ?? c.region;
      if ([...puntos].some(([o, n]) => o !== c && n >= 40 && o.region === regionDe && !esCiudad(o))) puntos.set(c, 1);
    }
  }

  const orden = [...puntos].filter(([, n]) => n > 0).sort((x, y) => y[1] - x[1]);
  if (!orden.length || orden[0][1] < 15) {
    // Nada claro: probar con errores de escritura ("Maipuu", "Providensia").
    const cerca = new Map<ComunaCL, number>();
    for (const p of partes) {
      const w = p.split(" ").filter((x) => !/\d/.test(x));
      for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= Math.min(w.length, i + 5); j++) {
        const t = w.slice(i, j).join(" ");
        if (t.length < 5) continue;
        for (const { nombre, c } of NOMBRES) {
          if (nombre.length < 5 || Math.abs(nombre.length - t.length) > 2) continue;
          const d = distancia(t, nombre);
          if (d > 0 && d <= (nombre.length >= 8 ? 2 : 1)) cerca.set(c, Math.min(cerca.get(c) ?? 9, d + (region && c.region !== region ? 3 : 0)));
        }
      }
    }
    const f = [...cerca].sort((x, y) => x[1] - y[1]).map(([c]) => c);
    const calles = orden.map(([c]) => c).filter((c) => !f.includes(c));
    const todas = [...f, ...calles];
    if (!todas.length) return { comuna: null, otras: [], dudosa: false, aviso: "", faltaNumero };
    return { comuna: todas[0], otras: todas.slice(1, 5), dudosa: true, faltaNumero, aviso: f.length ? "La comuna parece mal escrita. Confirme que sea esta." : "Ese nombre parece ser de una calle. Confirme la comuna con el cliente." };
  }
  const [mejor, n] = orden[0];
  const otras = orden.slice(1).filter(([, x]) => x !== 1).map(([c]) => c).slice(0, 4);
  const empate = orden.length > 1 && orden[1][1] >= 15 && n - orden[1][1] < 15;
  const ciudadSola = limpio(mejor.comuna) === "santiago" && n < 100 && !partes.some((p) => /santiago centro/.test(p));
  return {
    comuna: mejor, otras, faltaNumero, dudosa: empate || ciudadSola || n < 40,
    aviso: ciudadSola ? "Muchos clientes escriben «Santiago» por la ciudad. Confirme si la comuna es Santiago u otra." : empate ? "La dirección nombra más de una comuna. Escoja la correcta." : n < 40 ? "Confirme que esta sea la comuna." : "",
  };
}
