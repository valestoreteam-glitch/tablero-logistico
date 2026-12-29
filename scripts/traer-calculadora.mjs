// Copia la versión más reciente de la calculadora de rentabilidad al tablero, sin cambiarle nada.
// Uso: node scripts/traer-calculadora.mjs /ruta/a/index.html
// Se detiene si el archivo no es la versión pública: la otra copia trae el catálogo propio y este repositorio es público.
import { readFileSync, writeFileSync } from "node:fs";

const origen = process.argv[2];
if (!origen) throw new Error("Falta la ruta del index.html de la calculadora.");
const html = readFileSync(origen, "utf8");
if (!html.includes('KEY="calc-publica-v2"')) throw new Error("No es la versión pública (falta la clave calc-publica-v2).");
if (!/var D=\[\];/.test(html) || !/var RIT=\[\];/.test(html)) throw new Error("El archivo trae un catálogo de productos: no se copia a un repositorio público.");
if (!html.trimEnd().endsWith("</html>")) throw new Error("El archivo está incompleto.");
writeFileSync(new URL("../public/calculadora-app/index.html", import.meta.url), html);
console.log(`Calculadora copiada (${html.length} caracteres).`);
