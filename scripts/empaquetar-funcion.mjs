// Junta una Edge Function y sus archivos de ../_shared en un solo archivo, para publicarla desde el panel de Supabase.
// Uso: node scripts/empaquetar-funcion.mjs webhook-mastershop > /tmp/webhook-mastershop.ts
import { readFileSync } from "node:fs";
const nombre = process.argv[2];
const dir = new URL(`../supabase/functions/${nombre}/`, import.meta.url);
const vistos = new Set();
function cargar(url) {
  if (vistos.has(url.href)) return "";
  vistos.add(url.href);
  let s = readFileSync(url, "utf8");
  let previo = "";
  s = s.replace(/^import\s+\{[^}]*\}\s+from\s+"(\.\.?\/[^"]+)";\s*$/gm, (_, ruta) => { previo += cargar(new URL(ruta, url)) + "\n"; return ""; });
  return previo + s;
}
const principal = new URL("index.ts", dir);
let todo = cargar(principal);
// Lo compartido deja de exportar (un solo archivo); el index no exporta nada que se use fuera.
todo = todo.replace(/^export (async function|function|const|type)/gm, "$1");
process.stdout.write(todo);
