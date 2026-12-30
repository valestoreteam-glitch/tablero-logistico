// Lee una dirección escrita como llega del cliente y encuentra la ciudad. Sirve para cualquier país: cada uno pasa sus lugares.
// Todo corre en el navegador: la dirección no se envía ni se guarda.
import { sinTilde } from "@/lib/formato";

export type Lugar = {
  nombre: string;
  /** Departamentos (o provincias) donde puede estar; vacío si la base no lo dice. */
  deps: string[];
  alias?: string[];
};
export type LecturaLugar<L extends Lugar> = {
  lugar: L | null;
  otros: L[];
  dudoso: boolean;
  aviso: string;
  faltaNumero: boolean;
};
export type Territorio<L extends Lugar> = {
  pais: string;
  /** Cómo se llama la división mayor: departamento, provincia, región. */
  division: string;
  lugares: L[];
  /** Otras formas de escribir la división mayor: [como se escribe, nombre]. */
  divisiones: [string, string][];
  telefono: RegExp;
};

export const limpio = (s: string) => sinTilde(s).replace(/['’`´]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const VIA = /(?:^| )(?:av|avda|avenida|ak|calle|cll|cl|clle|carrera|cra|kra|kr|cr|diagonal|diag|dg|transversal|transv|tv|autopista|via|camino|carretera|barrio|br|urbanizacion|urb|conjunto|cjto|conj|edificio|edif|ed|torre|sector|vereda|vda|finca|manzana|mz|colonia|col|residencial|res|villa|condominio|parque|iglesia|colegio|hospital|centro comercial|cc|hotel|almacen|tienda|drogueria|aldea|caserio|canton|lotificacion|parcelamiento)(?: (?:de|del|la|las|los|el))*$/;

function distancia(a: string, b: string): number {
  let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const g = [i];
    for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    f = g;
  }
  return f[b.length];
}

export function crearLector<L extends Lugar>(t: Territorio<L>): (texto: string) => LecturaLugar<L> {
  const nombres = t.lugares.flatMap((l) => [l.nombre, ...(l.alias ?? [])].map((x) => ({ n: limpio(x), l })));
  const divs = [...t.divisiones, ...[...new Set(t.lugares.flatMap((l) => l.deps))].map((d): [string, string] => [d, d])]
    .map(([a, d]): [string, string] => [limpio(a), d]).sort((x, y) => y[0].length - x[0].length);
  const esLugar = new Set(nombres.map((x) => x.n));
  const pais = limpio(t.pais);
  const seLlama = (l: L, n: string) => [l.nombre, ...(l.alias ?? [])].some((x) => limpio(x) === n);

  return (texto) => {
    const sinTel = texto.replace(t.telefono, " ");
    const faltaNumero = !/\d|\bs\/?n\b/i.test(sinTel);
    let dep: string | null = null;
    // Divisiones que también son ciudad ("Boyacá", "Caldas"): solo mandan como departamento si hay otra ciudad.
    const quizas: { parte: string; dep: string }[] = [];
    const partes: string[] = [];
    for (const cruda of sinTel.split(/[,;\n|()]|\.\s|\s[-–]\s/)) {
      const cr = limpio(cruda);
      let p = esLugar.has(cr) ? cr : cr.replace(/^(?:ciudad|municipio|localidad|direccion|destino)(?: de)? /, "");
      if (p.endsWith(` ${pais}`)) p = p.slice(0, -pais.length - 1);
      const m = p.match(/(?:^| )(?:departamento|depto|dpto|dep|provincia|prov|estado)(?: del| de la| de los| de)? ([a-z ]+)$/);
      const conPalabra = m && divs.find(([a]) => m[1] === a);
      if (m && conPalabra) { dep = conPalabra[1]; p = p.slice(0, m.index).trim(); }
      else {
        const d = divs.find(([a]) => p === a || p.endsWith(` ${a}`));
        if (d && p === d[0]) {
          if (esLugar.has(p)) quizas.push({ parte: p, dep: d[1] });
          else { dep ??= d[1]; p = ""; }
        } else if (d) {
          // "Rionegro Antioquia": lo de antes termina en una ciudad de verdad.
          const antes = p.slice(0, -d[0].length - 1);
          if (!esLugar.has(p) && nombres.some((x) => antes === x.n || antes.endsWith(` ${x.n}`))) { dep ??= d[1]; p = antes; }
        }
      }
      if (p && p !== pais) partes.push(p);
    }

    const puntos = new Map<L, number>();
    partes.forEach((p, i) => {
      const vistos = nombres.flatMap(({ n, l }) => {
        const r: { a: number; b: number; l: L }[] = [];
        for (let k = ` ${p} `.indexOf(` ${n} `); k >= 0; k = ` ${p} `.indexOf(` ${n} `, k + 1)) r.push({ a: k, b: k + n.length, l });
        return r;
      });
      for (const v of vistos) {
        if (vistos.some((o) => o.a <= v.a && o.b >= v.b && o.b - o.a > v.b - v.a)) continue;
        const antes = p.slice(0, v.a).trim(), resto = p.slice(v.b).trim();
        let x = 15;
        if ((VIA.test(antes) && !/\d[a-z]{0,2} (?:calle|cll|avenida|ave|av)$/.test(antes)) || /^(?:n |no |nro |numero |sur |norte |este |oeste )?\d/.test(resto)) x = 5;
        else if (!antes && !resto) x = 60;
        else if (!resto) x = /\d/.test(antes) ? 45 : 20;
        else if (!antes) x = 25;
        puntos.set(v.l, Math.max(puntos.get(v.l) ?? 0, x + i));
      }
    });
    if (!dep) {
      const q = quizas.at(-1);
      // "Nariño, Nariño": ciudad y departamento se llaman igual.
      if (q && quizas.filter((x) => x.parte === q.parte).length > 1) {
        dep = q.dep;
        // "Siguatepeque, Comayagua, Comayagua": si además hay otra ciudad de ahí, manda esa.
        if ([...puntos].some(([l, x]) => x >= 45 && !seLlama(l, q.parte) && l.deps.includes(q.dep))) for (const l of [...puntos.keys()]) if (seLlama(l, q.parte)) puntos.delete(l);
      }
      if (q && !dep && [...puntos].some(([l, x]) => x >= 15 && !seLlama(l, q.parte))) {
        dep = q.dep;
        for (const l of [...puntos.keys()]) if (seLlama(l, q.parte)) puntos.delete(l);
      }
    }
    const cuadra = (l: L) => !dep || !l.deps.length || l.deps.includes(dep);
    for (const [l, x] of puntos) if (!cuadra(l)) puntos.set(l, x - 40);

    const orden = [...puntos].filter(([, x]) => x > 0).sort((x, y) => y[1] - x[1] || y[0].nombre.length - x[0].nombre.length);
    if (!orden.length || orden[0][1] < 15) {
      const cerca = new Map<L, number>();
      for (const p of partes) {
        const w = p.split(" ");
        for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= Math.min(w.length, i + 4); j++) {
          const s = w.slice(i, j).join(" ");
          if (s.length < 5 || /\d/.test(s) || VIA.test(w.slice(0, i).join(" "))) continue;
          for (const { n, l } of nombres) {
            if (n.length < 5 || Math.abs(n.length - s.length) > 2 || !cuadra(l)) continue;
            const d = distancia(s, n);
            if (d > 0 && d <= (n.length >= 8 ? 2 : 1)) cerca.set(l, Math.min(cerca.get(l) ?? 9, d));
          }
        }
      }
      const f = [...cerca].sort((x, y) => x[1] - y[1]).map(([l]) => l);
      const todos = [...f, ...orden.map(([l]) => l).filter((l) => !f.includes(l))];
      if (!todos.length) return { lugar: null, otros: [], dudoso: false, aviso: "", faltaNumero };
      return { lugar: todos[0], otros: todos.slice(1, 5), dudoso: true, faltaNumero, aviso: f.length ? "El nombre parece mal escrito. Confirme que sea este." : "Ese nombre parece ser de una calle o un barrio. Confirme la ciudad con el cliente." };
    }
    const [mejor, x] = orden[0];
    const otros = orden.slice(1).map(([l]) => l).slice(0, 4);
    const igual = otros.filter((l) => limpio(l.nombre) === limpio(mejor.nombre));
    const empate = orden.length > 1 && orden[1][1] >= 15 && x - orden[1][1] < 15;
    const varios = !dep && mejor.deps.length > 1;
    const mal = !cuadra(mejor);
    return {
      lugar: mejor, otros, faltaNumero, dudoso: empate || x < 25 || varios || mal,
      aviso: mal ? `La dirección dice ${dep}, y ${mejor.nombre} en la base es de ${mejor.deps.join(" o ")}. Confirme con el cliente.`
        : igual.length || varios ? `Hay más de un lugar con ese nombre. Confirme ${/^(?:provincia|regi)/.test(t.division) ? "la" : "el"} ${t.division} con el cliente.`
          : empate ? "La dirección nombra más de un lugar. Escoja el correcto." : x < 25 ? "Confirme que este sea el lugar." : "",
    };
  };
}
