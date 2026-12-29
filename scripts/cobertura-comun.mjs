// Ayudas para generar data/<pais>.json con el formato de lib/cobertura-lugares.ts.
import fs from "node:fs";
export const limpio = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’`´]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const CHICAS = new Set(["de", "del", "la", "las", "los", "el", "y", "en"]);
export const titulo = (s) => String(s).toLowerCase().replace(/\s+/g, " ").trim().split(" ").map((w, i) => (i && CHICAS.has(w) ? w : w.replace(/^([("¿]*)(\p{L})/u, (_, a, b) => a + b.toUpperCase()))).join(" ");
const tabla = (v) => { const m = new Map(); return (x) => { if (!m.has(x)) { m.set(x, v.length); v.push(x); } return m.get(x); }; };

/** 0 a domicilio, 1 punto de encuentro, 2 sin cobertura, 3 por confirmar, 4 en prueba. */
export function crear(transportadoras) {
  const tiempos = [], dias = [], idT = tabla(tiempos), idD = tabla(dias), lugares = [], vistos = new Set(), por = new Map();
  return {
    lugares,
    lugar(dep, nombre, alias = []) {
      const k = `${limpio(dep)}|${limpio(nombre)}`;
      if (!por.has(k)) { const l = { nombre, dep, alias: [], c: transportadoras.map(() => []), agencias: [] }; por.set(k, l); lugares.push(l); }
      const l = por.get(k);
      for (const a of alias) if (!l.alias.includes(a)) l.alias.push(a);
      return l;
    },
    fila(l, tr, pob, est = 0, tiempo = "", dia = "", punto = "", zona = "", nota = "") {
      const f = [pob, est, idT(tiempo), idD(dia), punto, zona, nota];
      while (f.at(-1) === "") f.pop();
      const k = `${lugares.indexOf(l)}|${tr}|${JSON.stringify(f)}`;
      if (!vistos.has(k)) { vistos.add(k); l.c[transportadoras.indexOf(tr)].push(f); }
    },
    guardar(archivo, extra = {}) {
      fs.writeFileSync(new URL(`../data/${archivo}.json`, import.meta.url), JSON.stringify({ transportadoras, tiempos, dias, ...extra, lugares: lugares.map((l) => (l.agencias.length ? [l.nombre, l.dep, l.alias, l.c, l.agencias] : [l.nombre, l.dep, l.alias, l.c])) }));
      console.log(`${archivo}: ${lugares.length} lugares; ${transportadoras.map((t, i) => `${t} ${lugares.filter((l) => l.c[i].some((f) => f[1] !== 2)).length}`).join(", ")}; con agencias ${lugares.filter((l) => l.agencias.length).length}`);
    },
  };
}
