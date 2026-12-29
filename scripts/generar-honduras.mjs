// Genera data/honduras.json. Uso: node scripts/generar-honduras.mjs <cobertura-agentes.json>
import fs from "node:fs";
import { crear, limpio, titulo } from "./cobertura-comun.mjs";
const D = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), filas = D.filas.HN;
const FZ = "Forza", CX = "Cargo Expreso (CAEX)", MV = "Moovin", UB = "Urbanbox";
const b = crear([FZ, CX, MV, UB]);
const DEP = ["Atlántida", "Colón", "Comayagua", "Copán", "Cortés", "Choluteca", "El Paraíso", "Francisco Morazán", "Gracias a Dios", "Intibucá", "Islas de la Bahía", "La Paz", "Lempira", "Ocotepeque", "Olancho", "Santa Bárbara", "Valle", "Yoro"];
const CAPITAL = "Tegucigalpa (Distrito Central)";
// Nombres distintos del mismo municipio, o poblados puestos como municipio en la base.
const UNIR = {
  "atlantida|atlantida": "La Masica", "colon|san rosa de aguan": "Santa Rosa de Aguán", "el paraiso|santa maria": "Danlí", "copan|la entrada": "Nueva Arcadia", "copan|san pedro": "San Pedro de Copán", "cortes|jucutama": "San Pedro Sula", "cortes|cortes": "San Francisco de Yojoa",
  "francisco morazan|distrito central": CAPITAL, "francisco morazan|comayaguela": CAPITAL, "francisco morazan|guaymaca": "Guaimaca", "francisco morazan|zamorano": "San Antonio de Oriente", "francisco morazan|campamento": ["Olancho", "Campamento"], "francisco morazan|concordia": ["Olancho", "Concordia"],
  "gracias a dios|villeda morales": "Ramón Villeda Morales", "intibuca|san miguelito": "San Miguel Guancapla", "la paz|yarumela": "La Paz", "la paz|humuya": ["Comayagua", "Humuya"], "lempira|san adres": "San Andrés", "lempira|san marcos de caiqui": "San Marcos de Caiquín",
  "valle|jicaro galan": "Nacaome", "valle|coyolito": "Amapala", "san antonio de copan|sinuapa": ["Ocotepeque", "Sinuapa"], "|santa maria del real": ["Olancho", "Santa María del Real"],
};
const ALIAS = { [CAPITAL]: ["Tegucigalpa", "Comayagüela", "Distrito Central", "TGU", "Tegus"], "San Pedro Sula": ["SPS"], "Nueva Arcadia": ["La Entrada", "La Entrada Copan"], "San Miguel Guancapla": ["San Miguelito"], "Santa Rosa de Copán": ["Santa Rosa"], "Ramón Villeda Morales": ["Villeda Morales"], "San Juan de Flores": ["Cantarranas"], "José Santos Guardiola": ["Oak Ridge"], "Las Vegas": ["Las Vegas de Santa Barbara"] };
const tildes = (s) => (s.normalize("NFD").match(/[\u0300-\u036f]/g) || []).length;
const mejorNombre = new Map();
for (const r of filas) { const k = `${limpio(r[0])}|${limpio(r[1])}`; if (!mejorNombre.has(k) || tildes(r[1]) > tildes(mejorNombre.get(k))) mejorNombre.set(k, r[1].trim()); }
function lugar(dep, muni) {
  const u = UNIR[`${limpio(dep)}|${limpio(muni)}`];
  const [d, m] = Array.isArray(u) ? u : [DEP.find((x) => limpio(x) === limpio(dep)), u ?? muni];
  if (!d) throw new Error(`sin departamento: ${dep} | ${muni}`);
  const n = m === CAPITAL ? m : mejorNombre.get(`${limpio(d)}|${limpio(m)}`) ?? m;
  return b.lugar(d, n, ALIAS[n] ?? []);
}
const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"], INI = ["lu", "ma", "mi", "ju", "vi", "sa", "do"];
function dias(s) {
  const t = limpio(s);
  if (/todos los dias/.test(t)) return "todos los días";
  const v0 = [...t.matchAll(/\b(lunes|lues|lun|lu|martes|mart|mar|miercoles|mier|mie|mi|jueves|juev|jue|viernes|vienes|vier|vie|vi|sabados?|sab|domingo|dom)\b/g)].map((x) => INI.indexOf(x[1].slice(0, 2)));
  let v = v0;
  // "Lunes - Viernes" es un rango; "Lunes-Jueves" y "Lunes-Miercoles" son dos días de ruta.
  if (v.length === 2 && ((/\sa\s/.test(` ${t} `)) || (v[1] >= 4 && /-/.test(s) && v[0] === 0))) v = Array.from({ length: v[1] - v[0] + 1 }, (_, i) => v[0] + i);
  v = [...new Set(v)].sort();
  return v.length > 2 && v.at(-1) - v[0] === v.length - 1 ? `${DIAS[v[0]]} a ${DIAS[v.at(-1)]}` : v.map((x) => DIAS[x]).join(", ");
}
const NO = /no (hay|tenemos) cobertura/i;
for (const [dep, muni, pob, tr, est, ti, di, , nota] of filas) {
  const t = ti ? (ti === "1 días" ? "1 día" : ti) : "";
  if (tr === "FORZA") b.fila(lugar(dep, muni), FZ, pob.trim(), 0, t, dias(di));
  else if (/^CAEX/.test(tr)) {
    const p = pob.replace(/\s*\(cabecera del municipio\)/i, "").replace(/^EL /, "El ").trim(), l = lugar(dep, muni);
    if (est === "SIN COBERTURA" || NO.test(di)) { b.fila(l, CX, p, 2); continue; }
    const enPunto = /encuent/i.test(di) || est === "PUNTO DE ENCUENTRO";
    const lugarPunto = (/encuent/i.test(di) ? di : nota).replace(/.*?p(unto)?( de)? encuent(ro|ra)\.?/i, "").replace(/, punto de encuentro/i, "").replace(/^\s*(en la|a la|en el|en|a)\s+/i, "").replace("saliza", "salida").replace("fte", "frente").replace("carrtera", "carretera").trim();
    const cond = [/centro/i.test(di) && !enPunto && "Solo la zona centro", /calles? principal/i.test(di) && "Solo la calle principal", /desvio/i.test(di) && !enPunto && "Hasta el desvío", /orilla/i.test(di) && !enPunto && "Orilla de carretera", /dos piezas/.test(di) && "Solo visita cuando hay más de dos piezas"].filter(Boolean).join(". ");
    b.fila(l, CX, p, enPunto ? 1 : 0, t, dias(enPunto && !/encuent/i.test(di) ? nota.split(/punto/i)[0] : di), lugarPunto, "", cond);
  }
}
// Moovin trabaja por rutas: cada lugar de la ruta se pone en su municipio. [departamento, municipio, lugares, días]
const LMV = "Lun, Mié, Vie", LS = "Lun a Sáb", MJ = "Mar, Jue";
const RUTAS = [
  ["Cortés", "San Pedro Sula", "", ""], ["Cortés", "San Pedro Sula", "Cofradía/Naco/Chamelecón/Pita", LS], ["Cortés", "San Pedro Sula", "Cemcol/Río Blanco/Fesitran/Quebrada Seca", ""], ["Cortés", "La Lima", "", ""], ["Cortés", "San Manuel", "", ""], ["Yoro", "El Progreso", "", LS],
  ["Cortés", "Choloma", "", LMV], ["Cortés", "Choloma", "López Arellano", ""], ["Cortés", "Puerto Cortés", "Río Nance/Río Blanquito/Baracoa/Campana/El Chile/Centro", LMV], ["Cortés", "Puerto Cortés", "El Porvenir/Cieneguita/Tulián/Río Coto", ""], ["Cortés", "Omoa", "", ""], ["Cortés", "Omoa", "Masca/Cuyamel/Tegucigalpita/Río Chiquito/Chivana", ""],
  ["Yoro", "Santa Rita", "", LS], ["Cortés", "Villanueva", "2 Caminos", LS], ["Cortés", "San Francisco de Yojoa", "Río Lindo", LS], ["Cortés", "Santa Cruz de Yojoa", "", ""], ["Cortés", "Santa Cruz de Yojoa", "Peña Blanca", LS], ["Cortés", "Santa Cruz de Yojoa", "La Buena Fe/Bogape", ""], ["Santa Bárbara", "Las Vegas", "", LS], ["Santa Bárbara", "San Pedro Zacapa", "", LS],
  ...["San Nicolás", "Nuevo Celilac", "Trinidad", "Concepción del Sur", "San José de Colinas"].map((m) => ["Santa Bárbara", m, "", MJ]), ...["San Vicente Centenario", "Ceguaca", "Arada", "Petoa", "Chinda", "Ilama"].map((m) => ["Santa Bárbara", m, "", ""]),
  ...["Azacualpa", "Macuelizo", "Quimistán", "San Marcos"].map((m) => ["Santa Bárbara", m, "", LMV]), ["Santa Bárbara", "Quimistán", "Pinalejo", LMV], ...["Trinidad de Copán", "Veracruz", "San Nicolás", "Dulce Nombre", "Concepción", "Dolores"].map((m) => ["Copán", m, "", ""]),
  ["Francisco Morazán", "Distrito Central", "", LS], ["Comayagua", "Siguatepeque", "", "Lun a Vie"], ["Comayagua", "Taulabé", "", "Lun a Vie"],
];
const antes = b.lugares.length;
for (const [d, m, ps, di] of RUTAS) for (const p of ps.split("/")) b.fila(lugar(d, m), MV, p, 0, "", di, "", "", "Va por ruta: confirme el barrio con Moovin");
if (b.lugares.length !== antes) throw new Error(`ruta con municipio nuevo: ${b.lugares.slice(antes).map((l) => l.nombre)}`);
// Urbanbox trae solo la colonia. Todas son de Tegucigalpa y Comayagüela (UNAH, Suyapa, Loarque, Kennedy, Carrizal).
const cap = lugar("Francisco Morazán", "Distrito Central");
for (const r of filas.filter((x) => x[3] === "URBANBOX")) for (const p of /^Cerro grande zona 1/.test(r[2]) ? ["Cerro Grande zona 1", "Cerro Grande zona 2", "Cerro Grande zona 3", "Cerro Grande zona 5", "Cerro Grande zona 8"] : [r[2].replace(/\s+/g, " ").trim()]) b.fila(cap, UB, p, r[4] === "SIN COBERTURA" ? 2 : 0, "", "", "", "", r[8] ? `Entrega: ${r[8].trim()}` : "");
// Agencias: van al municipio que nombra la agencia o su dirección.
const DE = [["tela", "Atlántida", "Tela"], ["ceiba", "Atlántida", "La Ceiba"], ["san marcos de colon", "Choluteca", "San Marcos de Colón"], ["trujillo", "Colón", "Trujillo"], ["tocoa", "Colón", "Tocoa"], ["siguatepeque", "Comayagua", "Siguatepeque"], ["la entrada", "Copán", "Nueva Arcadia"], ["santa rosa", "Copán", "Santa Rosa de Copán"], ["agencia villanueva", "Cortés", "Villanueva"], ["agencia puerto cortes", "Cortés", "Puerto Cortés"], ["agencia choloma", "Cortés", "Choloma"], ["pena blanca", "Cortés", "Santa Cruz de Yojoa"], ["talanga", "Francisco Morazán", "Talanga"], ["trojes", "El Paraíso", "Trojes"], ["agencia danli", "El Paraíso", "Danlí"], ["agencia la esperanza", "Intibucá", "La Esperanza"], ["agencia marcala", "La Paz", "Marcala"], ["agencia movil la paz", "La Paz", "La Paz"], ["ocotepeque", "Ocotepeque", "Ocotepeque"], ["juticalpa", "Olancho", "Juticalpa"], ["catacamas", "Olancho", "Catacamas"], ["agencia santa barbara", "Santa Bárbara", "Santa Bárbara"], ["san lorenzo", "Valle", "San Lorenzo"], ["nacaome", "Valle", "Nacaome"], ["olanchito", "Yoro", "Olanchito"], ["agencia morazan yoro", "Yoro", "Morazán"], ["agencia el progreso", "Yoro", "El Progreso"]];
const POR_DEP = { cortes: ["Cortés", "San Pedro Sula"], "francisco morazan": ["Francisco Morazán", "Distrito Central"], choluteca: ["Choluteca", "Choluteca"], comayagua: ["Comayagua", "Comayagua"] };
let na = 0;
for (const [dep, , , , nombre, dir] of D.agencias.HN) {
  if (!dir || dir === "Dirección") continue;
  const t = limpio(`${nombre} ${dir}`), x = DE.find(([k, d]) => t.includes(k) && (limpio(d) === limpio(dep) || limpio(dep) === "danli")), y = x ? [x[1], x[2]] : POR_DEP[limpio(dep)];
  if (!y) throw new Error(`agencia sin municipio: ${dep} ${nombre}`);
  lugar(...y).agencias.push([/^FD EX/.test(nombre) ? `Forza, ${titulo(nombre.replace(/^FD EX. /, "")).replace("Blv", "Bulevar")}` : `Cargo Expreso, ${nombre}`, dir.trim()]); na++;
}
b.lugares.sort((x, y) => DEP.indexOf(x.dep) - DEP.indexOf(y.dep));
b.guardar("honduras");
console.log("agencias", na, DEP.map((d) => `${d} ${b.lugares.filter((l) => l.dep === d).length}`).join("; "));
