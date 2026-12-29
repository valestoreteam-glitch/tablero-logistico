// Genera data/{nicaragua,costa-rica,peru,ecuador}.json.
// Uso: node scripts/generar-paises.mjs <cobertura-agentes.json> <dropi-cobertura.json> <distritos de Costa Rica.json>
import fs from "node:fs";
import { crear, limpio, titulo } from "./cobertura-comun.mjs";
const leer = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const base = leer(process.argv[2]), mapa = leer(new URL("../data/cobertura.json", import.meta.url));

// Nicaragua: 74 destinos de rutas primarias. Tiempos del dueño: Managua 24 horas; lo demás, 48 a 72 horas.
{
  const T = "Drop / Boxful", b = crear([T]);
  const ALIAS = { "Diriá": ["Diria"], "La Paz Carazo": ["La Paz de Carazo"], "Santa Cruz": ["Santa Cruz de Estelí"], "La Paz Centro": [], "Managua": ["Managua capital"] };
  for (const [dep, m, , , ruta] of base.filas.NI) b.fila(b.lugar(dep, m, ALIAS[m] ?? []), T, "", 0, m === "Managua" ? "24 horas" : "48 a 72 horas como máximo", "", "", "", `Ruta ${ruta.toLowerCase().replace(/ (a|b)$/, (x) => x.toUpperCase())}`);
  b.guardar("nicaragua");
}

// Costa Rica: los 84 cantones con sus distritos. Moovin y WYN llegan a todos; de las otras tres solo hay tiempo por cantón.
{
  const TR = ["Moovin", "WYN (Wyn Mail America)", "Correos Costa Rica", "Puerta a Puerta", "Red Logistic"], b = crear(TR);
  const distritos = leer(process.argv[4]);
  const ALIAS = { "San José": ["San Jose centro", "Chepe"], "Vázquez de Coronado": ["Coronado"], "Montes de Oca": ["San Pedro de Montes de Oca"], "Quepos": ["Aguirre"], "Zarcero": ["Alfaro Ruiz"], "Sarchí": ["Valverde Vega"], "San Carlos": ["Ciudad Quesada"], "Pococí": ["Guapiles"], "Pérez Zeledón": ["Perez Zeledon", "San Isidro del General", "San Isidro de El General"], "Puntarenas": ["Puntarenas centro"] };
  const cantones = new Map();
  for (const l of mapa.TXT_CR.split(";").filter(Boolean)) {
    const [n, d, , , cols] = l.split("|"), dep = mapa.DEP_CR[Number(d)], x = b.lugar(dep, n, ALIAS[n] ?? []);
    cantones.set(`${limpio(dep)}|${limpio(n)}`, { x, t: (cols ?? "").split(",").map((c) => (c ? `${Number(c.split(":")[0]).toFixed(1).replace(".", ",")} días en promedio` : "")) });
  }
  const sin = new Set();
  for (const [p, c, d] of distritos) {
    const k = cantones.get(`${limpio(p)}|${limpio(c)}`);
    if (!k) { sin.add(`${p}|${c}`); continue; }
    [0, 1].forEach((i) => b.fila(k.x, TR[i], d, 0, k.t[i] ?? ""));
  }
  for (const { x, t } of cantones.values()) {
    if (!x.c[0].length) console.log("cantón sin distritos en la lista:", x.nombre);
    [2, 3, 4].forEach((i) => t[i] && b.fila(x, TR[i], "", 0, t[i]));
  }
  if (sin.size) console.log("cantones de la lista sin mapa:", [...sin]);
  b.guardar("costa-rica");
}

// Perú: distritos con agencia Shalom, más las ciudades de Swayp y Alidriver.
{
  const SW = "Swayp", AL = "Alidriver", SH = "Shalom", b = crear([SW, AL, SH]);
  const NOMBRE = { "ate vitarte": "Ate", "cercado lima": "Lima Cercado", "brena": "Breña", "rimac": "Rímac", "jesus maria": "Jesús María", "lurin": "Lurín", "ancon": "Ancón", "parinas": "Talara (Pariñas)", "san martin de porres": "San Martín de Porres", "villa maria del triunfo": "Villa María del Triunfo", "26 de octubre": "Veintiséis de Octubre", "huanuco": "Huánuco", "mi peru": "Mi Perú", "pachacamac": "Pachacámac", "ferrenafe": "Ferreñafe", "jose leonardo ortiz": "José Leonardo Ortiz" };
  const ALIAS = { "Ate": ["Vitarte", "Ate Vitarte"], "Lima Cercado": ["Lima", "Cercado de Lima", "Cercado Lima", "Centro de Lima"], "Santiago de Surco": ["Surco"], "San Juan de Lurigancho": ["SJL"], "San Juan de Miraflores": ["SJM"], "San Martín de Porres": ["SMP"], "Villa María del Triunfo": ["VMT"], "Villa el Salvador": ["VES"], "Lurigancho": ["Chosica", "Huachipa", "Lurigancho Chosica"], "Magdalena del Mar": ["Magdalena"], "Talara (Pariñas)": ["Talara", "Pariñas"], "Chincha Alta": ["Chincha"], "Veintiséis de Octubre": ["26 de Octubre"], "Cusco": ["Cuzco"], "Pucallpa Calleria": ["Pucallpa", "Calleria"], "Pucallpa Manantay": ["Manantay"], "Pucallpa Yarinacocha": ["Yarinacocha"], "Iquitos San Juan Bautista": ["San Juan Bautista"], "Tambopata": ["Puerto Maldonado"], "Wanchaq": ["Huanchaq"] };
  const dis = new Map();
  const poner = (dep, prov, d) => { const n = NOMBRE[limpio(d)] ?? d, l = b.lugar(dep, n, ALIAS[n] ?? []); l.prov ??= limpio(prov); dis.set(l, 1); return l; };
  for (const [dep, prov, d, , ag, dir, hor] of base.agencias.PE) poner(dep, prov, d).agencias.push([`Shalom, ${titulo(ag)}`, `${titulo(dir)}. ${titulo(hor).replace(/ - /, ", de ").replace(/ a (?=\d)/i, " a ")}`]);
  for (const d of ["Barranco", "San Luis", "San Miguel", "Chaclacayo", "Pucusana", "Punta Negra", "San Bartolo", "Santa María del Mar"]) poner("Lima", "Lima", d);
  // ciudad de la base → [departamento, provincia, distritos que son la ciudad]
  const CIUDAD = { Trujillo: ["La Libertad", "trujillo"], Chiclayo: ["Lambayeque", "chiclayo"], Piura: ["Piura", "piura"], Arequipa: ["Arequipa", "arequipa"], Cusco: ["Cusco", "cusco"], Huancayo: ["Junín", "huancayo"], Chimbote: ["Áncash", "santa"], Tarapoto: ["San Martín", "san martin"], Sullana: ["Piura", "sullana"], Paita: ["Piura", "paita"], Talara: ["Piura", "talara", "Talara (Pariñas)"], Cajamarca: ["Cajamarca", "cajamarca"], Juliaca: ["Puno", "san roman"], Puno: ["Puno", "puno"], Tacna: ["Tacna", "tacna"], Ayacucho: ["Ayacucho", "huamanga"], Ica: ["Ica", "ica"], Pisco: ["Ica", "pisco"], Chincha: ["Ica", "chincha", "Chincha Alta"], Huaraz: ["Áncash", "huaraz"], Huanuco: ["Huánuco", "huanuco", "Huánuco"], Pucallpa: ["Ucayali", "coronel portillo", "Pucallpa Calleria"], Iquitos: ["Loreto", "maynas"], Ilo: ["Moquegua", "ilo"], "Puerto Maldonado": ["Madre de Dios", "tambopata", "Tambopata"], Moquegua: ["Moquegua", "mariscal nieto"], Abancay: ["Apurímac", "abancay"] };
  const NOTAS = { Chiclayo: "Alrededores: una vez por semana, con costo adicional", Cusco: "Alrededores: una vez por semana, con costo adicional", Sullana: "Sin entregas después de las 2 p. m.", Paita: "El horario depende del volumen" };
  const LEJOS = new Set(["Ancón", "Santa Rosa", "Lurín", "Pachacámac", "Cieneguilla", "Punta Hermosa", "Punta Negra", "Pucusana", "San Bartolo", "Santa María del Mar", "Chaclacayo", "Lurigancho", "Carabayllo"]);
  for (const [, c, , tr, est, ti] of base.filas.PE) {
    if (c === "Lima") continue;
    const [dep, prov, d = c] = CIUDAD[c], t = tr === "SWAYP" ? SW : AL, tiempo = tr === "SWAYP" ? ti : "";
    b.fila(poner(dep, prov, d), t, "", est === "EN PRUEBA" ? 4 : 0, tiempo, "", "", "", t === AL ? NOTAS[c] ?? "" : "");
    for (const l of b.lugares) if (l.dep === dep && l.prov === prov && limpio(l.nombre) !== limpio(NOMBRE[limpio(d)] ?? d)) b.fila(l, t, "", 3, tiempo, "", "", "", `La base dice ${c === "Huanuco" ? "Huánuco" : c}: confirme si entra este distrito`);
  }
  for (const l of b.lugares) if (l.prov === "lima" || l.dep === "Callao") b.fila(l, AL, "", l.dep === "Callao" || LEJOS.has(l.nombre) ? 3 : 0, "", "", "", "", l.dep === "Callao" ? "La base solo dice Lima: confirme si entra Callao" : LEJOS.has(l.nombre) ? "Distrito alejado: confirme la zona. Puede tener recargo de S/ 3 a S/ 5" : "Trabaja por zonas de Lima. Algunas tienen recargo de S/ 3 a S/ 5");
  for (const l of b.lugares) if (l.agencias.length) b.fila(l, SH, "", 5);
  b.lugares.sort((x, y) => x.dep.localeCompare(y.dep, "es") || x.nombre.localeCompare(y.nombre, "es"));
  b.guardar("peru");
}

// Ecuador: catálogo de ciudades de Dropi (8 dic 2026). Trae el trayecto, no la transportadora de cada ciudad.
{
  const T = "Dropi", b = crear([T]), D = leer(process.argv[3]), { ciudades } = D.paises.EC;
  const PROV = { MANABI: "Manabí", "LOS RIOS": "Los Ríos", BOLIVAR: "Bolívar", SUCUMBIOS: "Sucumbíos", GALAPAGOS: "Galápagos", "SANTO DOMINGO DE LOS TSACHILAS": "Santo Domingo de los Tsáchilas", "CAÑAR": "Cañar" };
  const NOM = { "BANOS": "Baños", "CANAR": "Cañar", "DURAN": "Durán", "SAMBORONDON": "Samborondón", "MACHACHI": "Machachi", "SANGOLQUI": "Sangolquí", "RUMINAHUI": "Rumiñahui", "SALCEDO": "Salcedo", "EL COCA": "El Coca", "MONTANITA": "Montañita", "QUININDE": "Quinindé", "JIPIJAPA": "Jipijapa", "LOGRONO": "Logroño", "LAS PENAS": "Las Peñas", "ZARATE": "Zárate" };
  const ALIAS = { "Baños de Agua Santa": ["Baños"], "Francisco de Orellana": ["Puerto Francisco de Orellana"], "Santo Domingo": ["Santo Domingo de los Colorados", "Santo Domingo de los Tsachilas"], "Sangolquí": ["Rumiñahui"], "Lago Agrio": ["Nueva Loja"], "Pedro V. Maldonado": ["Pedro Vicente Maldonado"], "Durán": ["Eloy Alfaro Duran"] };
  const orden = { P: 0, S: 1, E: 2, O: 3, G: 4, "-": 5 }, mejor = new Map();
  for (const [p, c, t] of ciudades) {
    const m = c.match(/^(.*?)\s*\((.*)$/), n0 = (m ? m[1] : c).replace(/\.$/, "").trim(), n = NOM[n0] ?? titulo(n0), dep = PROV[p] ?? titulo(p), k = `${dep}|${limpio(n)}`;
    const v = mejor.get(k);
    if (!v || orden[t] < orden[v.t]) mejor.set(k, { dep, n: v && /[^\x00-\x7f]/.test(v.n) ? v.n : n, t });
  }
  for (const { dep, n, t } of mejor.values()) b.fila(b.lugar(dep, n, ALIAS[n] ?? []), T, "", t === "-" ? 3 : 0, "", "", "", "", D.leyenda[t].replace(" en Dropi", ""));
  b.lugares.sort((x, y) => x.dep.localeCompare(y.dep, "es") || x.nombre.localeCompare(y.nombre, "es"));
  b.guardar("ecuador");
}
