// Genera data/guatemala.json. Uso: node scripts/generar-guatemala.mjs <cobertura-agentes.json>
// Fuente: Base Maestra Logística (solo Forza y Cargo Expreso, las dos con las que se trabaja en Guatemala). La lista de los 340 municipios solo une las distintas formas de escribir el mismo nombre.
import fs from "node:fs";
const filas = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).filas.GT;
const limpio = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’`´]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const MUNICIPIOS = {
  "Guatemala": "Ciudad de Guatemala=Guatemala=Capital|Santa Catarina Pinula|San José Pinula|San José del Golfo|Palencia|Chinautla|San Pedro Ayampuc|Mixco|San Pedro Sacatepéquez|San Juan Sacatepéquez|San Raymundo|Chuarrancho|Fraijanes|Amatitlán|Villa Nueva|Villa Canales|San Miguel Petapa=Petapa",
  "El Progreso": "Guastatoya|Morazán|San Agustín Acasaguastlán|San Cristóbal Acasaguastlán|El Jícaro|Sansare|Sanarate|San Antonio La Paz",
  "Sacatepéquez": "Antigua Guatemala=Antigua=La Antigua|Jocotenango|Pastores|Sumpango|Santo Domingo Xenacoj|Santiago Sacatepéquez|San Bartolomé Milpas Altas|San Lucas Sacatepéquez|Santa Lucía Milpas Altas|Magdalena Milpas Altas|Santa María de Jesús|Ciudad Vieja|San Miguel Dueñas|San Juan Alotenango=Alotenango|San Antonio Aguas Calientes|Santa Catarina Barahona",
  "Chimaltenango": "Chimaltenango|San José Poaquil|San Martín Jilotepeque|San Juan Comalapa=Comalapa|Santa Apolonia|Tecpán Guatemala=Tecpan|Patzún|San Miguel Pochuta=Pochuta|Patzicía|Santa Cruz Balanyá|Acatenango|San Pedro Yepocapa=Yepocapa|San Andrés Itzapa|Parramos|Zaragoza|El Tejar",
  "Escuintla": "Escuintla|Santa Lucía Cotzumalguapa|La Democracia|Siquinalá|Masagua|Tiquisate|La Gomera|Guanagazapa|Puerto San José=San Jose|Iztapa|Palín|San Vicente Pacaya|Nueva Concepción|Sipacate",
  "Santa Rosa": "Cuilapa|Barberena|Santa Rosa de Lima|Casillas|San Rafael Las Flores|Oratorio|San Juan Tecuaco|Chiquimulilla|Taxisco|Santa María Ixhuatán|Guazacapán|Santa Cruz Naranjo|Pueblo Nuevo Viñas|Nueva Santa Rosa",
  "Sololá": "Sololá|San José Chacayá|Santa María Visitación|Santa Lucía Utatlán|Nahualá|Santa Catarina Ixtahuacán|Santa Clara La Laguna|Concepción|San Andrés Semetabaj|Panajachel=Pana|Santa Catarina Palopó|San Antonio Palopó|San Lucas Tolimán|Santa Cruz La Laguna|San Pablo La Laguna|San Marcos La Laguna|San Juan La Laguna|San Pedro La Laguna|Santiago Atitlán",
  "Totonicapán": "Totonicapán|San Cristóbal Totonicapán|San Francisco El Alto|San Andrés Xecul|Momostenango|Santa María Chiquimula|Santa Lucía La Reforma|San Bartolo Aguas Calientes=San Bartolo",
  "Quetzaltenango": "Quetzaltenango=Xela|Salcajá|Olintepeque|San Carlos Sija|Sibilia|Cabricán|Cajolá|San Miguel Sigüilá|San Juan Ostuncalco=Ostuncalco|San Mateo|Concepción Chiquirichapa|San Martín Sacatepéquez|Almolonga|Cantel|Huitán|Zunil|Colomba|San Francisco La Unión|El Palmar|Coatepeque|Génova|Flores Costa Cuca|La Esperanza|Palestina de los Altos",
  "Suchitepéquez": "Mazatenango|Cuyotenango|San Francisco Zapotitlán|San Bernardino|San José El Ídolo|Santo Domingo Suchitepéquez=Santo Domingo|San Lorenzo Suchitepéquez=San Lorenzo|Samayac|San Pablo Jocopilas|San Antonio Suchitepéquez|San Miguel Panán|San Gabriel|Chicacao|Patulul|Santa Bárbara|San Juan Bautista|Santo Tomás La Unión|Zunilito|Pueblo Nuevo|Río Bravo|San José La Máquina=La Maquina",
  "Retalhuleu": "Retalhuleu=Reu|San Sebastián=San Sebastian Huehuetenango|Santa Cruz Muluá|San Martín Zapotitlán|San Felipe|San Andrés Villa Seca|Champerico|Nuevo San Carlos|El Asintal",
  "San Marcos": "San Marcos|San Pedro Sacatepéquez|San Antonio Sacatepéquez|Comitancillo|San Miguel Ixtahuacán|Concepción Tutuapa|Tacaná|Sibinal|Tajumulco|Tejutla|San Rafael Pie de la Cuesta|Nuevo Progreso|El Tumbador|El Rodeo=San Jose El Rodeo|Malacatán|Catarina|Ayutla=Tecun Uman=Ciudad Tecun Uman|Ocós|San Pablo|El Quetzal|La Reforma|Pajapita|Ixchiguán|San José Ojetenam=San Jose Ojetenan|San Cristóbal Cucho|Sipacapa|Esquipulas Palo Gordo|Río Blanco|San Lorenzo|La Blanca",
  "Huehuetenango": "Huehuetenango=Huehue|Chiantla|Malacatancito|Cuilco|Nentón|San Pedro Necta|Jacaltenango|San Pedro Soloma=Soloma|San Ildefonso Ixtahuacán|Santa Bárbara=Santa Barbara Huehuetenango|La Libertad=La Libertad Huehuetenango|La Democracia=La Democracia Huehuetenango|San Miguel Acatán|San Rafael La Independencia|Todos Santos Cuchumatán=Todos Santos Cuchumatanes=Todos Santos|San Juan Atitán|Santa Eulalia|San Mateo Ixtatán|Colotenango|San Sebastián Huehuetenango|Tectitán|Concepción Huista|San Juan Ixcoy|San Antonio Huista|San Sebastián Coatán|Santa Cruz Barillas=Barillas|Aguacatán|San Rafael Petzal|San Gaspar Ixchil|Santiago Chimaltenango|Santa Ana Huista|Unión Cantinil|Petatán",
  "Quiché": "Santa Cruz del Quiché=Quiche|Chiché|Chinique|Zacualpa|Chajul|Chichicastenango=Chichi|Patzité|San Antonio Ilotenango|San Pedro Jocopilas|Cunén|San Juan Cotzal|Joyabaj|Santa María Nebaj=Nebaj|San Andrés Sajcabajá|Uspantán|Sacapulas|San Bartolomé Jocotenango|Canillá|Chicamán|Ixcán=Playa Grande|Pachalum",
  "Baja Verapaz": "Salamá|San Miguel Chicaj|Rabinal|Cubulco|Granados|Santa Cruz El Chol=El Chol|San Jerónimo|Purulhá",
  "Alta Verapaz": "Cobán|Santa Cruz Verapaz|San Cristóbal Verapaz|Tactic|Tamahú|Tucurú|Panzós|Senahú|San Pedro Carchá=Carcha|San Juan Chamelco=Chamelco|Lanquín|Santa María Cahabón=Cahabon|Chisec|Chahal|Fray Bartolomé de las Casas|Santa Catalina La Tinta=La Tinta|Raxruhá",
  "Petén": "Flores|San José|San Benito|San Andrés|La Libertad|San Francisco|Santa Ana|Dolores|San Luis|Sayaxché|Melchor de Mencos|Poptún|Las Cruces|El Chal",
  "Izabal": "Puerto Barrios|Livingston|El Estor|Morales|Los Amates",
  "Zacapa": "Zacapa|Estanzuela|Río Hondo|Gualán|Teculután|Usumatlán|Cabañas|San Diego|La Unión|Huité|San Jorge",
  "Chiquimula": "Chiquimula|San José La Arada|San Juan Ermita|Jocotán|Camotán|Olopa|Esquipulas|Concepción Las Minas|Quezaltepeque=Quetzaltepeque|San Jacinto|Ipala",
  "Jalapa": "Jalapa|San Pedro Pinula|San Luis Jilotepeque|San Manuel Chaparrón|San Carlos Alzatate|Monjas|Mataquescuintla",
  "Jutiapa": "Jutiapa|El Progreso|Santa Catarina Mita|Agua Blanca|Asunción Mita|Yupiltepeque|Atescatempa|Jerez|El Adelanto|Zapotitlán|Comapa|Jalpatagua|Conguaco|Moyuta|Pasaco|San José Acatempa|Quesada",
};
const TRANSP = ["Forza", "Cargo Expreso (CAEX)"];
const cual = (t) => (t === "FORZA" ? 0 : /^CAEX/.test(t) ? 1 : -1);
/** Poblados que Cargo Expreso marca en su propia base como "Eliminar, no tenemos cobertura". */
const SIN_CAEX = new Set(["Alta Verapaz|Coban|Corozal Ruta A Playa Grande", "Petén|Flores|El Ramonal", "Petén|Flores|San Miguel", "Petén|San Andres|La Ceibita", "Petén|La Libertad|Las Flores"].map((x) => x.split("|").map(limpio).join("|")));
let quitadas = 0;
const deps = Object.keys(MUNICIPIOS);
const indice = new Map(), lugares = [];
for (const d of deps) for (const m of MUNICIPIOS[d].split("|")) {
  const [nombre, ...alias] = m.split("=");
  const l = { nombre, dep: d, alias: alias.filter((a) => a !== "San Sebastian Huehuetenango" || d === "Huehuetenango"), c: [[], []] };
  lugares.push(l);
  for (const x of [nombre, ...alias]) indice.set(`${limpio(d)}|${limpio(x)}`, l);
}

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
/** "Lun-Sab", "MAR-JUE-SABA", "Lun, Mie, Vie", "Mar a Vie" → "Lun a Sáb", "Mar, Jue, Sáb". */
function dias(s) {
  const t = limpio(s).split(" ").filter(Boolean);
  const n = t.map((x) => (x === "a" ? "a" : DIAS.findIndex((d) => limpio(d) === x.slice(0, 3)))).filter((x) => x !== -1);
  let v = n.filter((x) => x !== "a");
  if (v.length === 2 && (n.includes("a") || /^\s*\w+\s*-\s*\w+\s*$/.test(s))) v = Array.from({ length: v[1] - v[0] + 1 }, (_, i) => v[0] + i);
  v = [...new Set(v)].sort();
  if (v.length > 2 && v.at(-1) - v[0] === v.length - 1) return `${DIAS[v[0]]} a ${DIAS[v.at(-1)]}`;
  return v.map((x) => DIAS[x]).join(", ");
}
function tiempo(s) {
  const t = limpio(s);
  if (!t) return "";
  if (/siguiente/.test(t)) return "al día siguiente";
  const h = t.match(/^(\d+) (\d+) horas$/);
  if (h) { const [a, b] = [Number(h[1]), Number(h[2])].sort((x, y) => x - y); return `${a} a ${b} horas`; }
  const d = t.match(/(\d+)(?: a)? (\d+) dias/);
  if (d) return d[1] === d[2] ? `${d[1]} días` : `${d[1]} a ${d[2]} días`;
  if (/^3 dias$/.test(t)) return "3 días";
  throw new Error(`tiempo sin leer: ${s}`);
}
const tabla = (v) => { const m = new Map(v.map((x, i) => [x, i])); return (x) => { if (!m.has(x)) { m.set(x, v.length); v.push(x); } return m.get(x); }; };
const T = [], D = [], idT = tabla(T), idD = tabla(D);
const sueltas = [], vistos = new Set();
for (const [dep0, muni0, pob0, tr, est, ti, di, , nota] of filas) {
  const k = cual(tr);
  if (k < 0) continue;
  let muni = muni0;
  if (!muni && /Ayarza/.test(pob0)) muni = "Casillas";
  if (muni === "Chinatla") muni = "San Antonio Aguas Calientes"; // el poblado lo dice; "Chinatla" es un error de la base
  const l = indice.get(`${limpio(dep0)}|${limpio(muni)}`);
  if (!l) { sueltas.push([dep0, muni0, pob0, tr].join(" | ")); continue; }
  const pob = /^Zonas:/.test(pob0) ? pob0 : pob0.replace(/\s*,[^,]*,[^,]*$/, "").trim();
  const sinCaex = k === 1 && SIN_CAEX.has([l.dep, l.nombre, pob].map(limpio).join("|"));
  if (sinCaex) quitadas++;
  const pe = (nota.match(/Punto de encuentro: ([^;]*)/) || [])[1] || "", zr = (nota.match(/Zona roja: ([^;]*)/) || [])[1] || "";
  const f = [pob, sinCaex ? 2 : est === "PUNTO DE ENCUENTRO" ? 1 : 0, idT(tiempo(ti)), idD(dias(di)), pe.trim(), zr.trim()];
  while (f.at(-1) === "") f.pop();
  const llave = `${l.dep}|${l.nombre}|${k}|${JSON.stringify(f)}`;
  if (vistos.has(llave)) continue;
  vistos.add(llave);
  l.c[k].push(f);
}
const salida = { transportadoras: TRANSP, tiempos: T, dias: D, lugares: lugares.map((l) => [l.nombre, l.dep, l.alias, l.c]) };
fs.writeFileSync(new URL("../data/guatemala.json", import.meta.url), JSON.stringify(salida));
console.log(`Marcadas sin cobertura por Cargo Expreso: ${quitadas} de ${SIN_CAEX.size}`);
console.log(`${lugares.length} municipios; filas sin municipio: ${sueltas.length}`);
sueltas.forEach((s) => console.log("  ", s));
console.log("Municipios sin ninguna transportadora:", lugares.filter((l) => l.c.every((x) => !x.length)).map((l) => `${l.nombre} (${l.dep})`).join(", ") || "ninguno");
console.log(TRANSP.map((t, k) => `${t}: ${lugares.filter((l) => l.c[k].length).length}`).join("; "), "\n", T, D);
