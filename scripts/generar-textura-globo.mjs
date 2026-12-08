// Genera los contornos de todos los países en proyección equirectangular (2048 x 1024)
// para pintar la textura a color del globo.
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoEquirectangular, geoPath } from "d3-geo";

const mundo = JSON.parse(readFileSync("node_modules/world-atlas/countries-110m.json", "utf8"));
const paises = feature(mundo, mundo.objects.countries);
const W = 2048, H = 1024;
const proy = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]).precision(0.5);
const ruta = geoPath(proy).digits(1);
const salida = paises.features
  .filter((f) => String(f.id) !== "010")
  .map((f) => ({ id: String(f.id ?? f.properties.name), d: ruta(f) }))
  .filter((p) => p.d);
writeFileSync("data/globo-textura.json", JSON.stringify({ ancho: W, alto: H, paises: salida }));
console.log("paises", salida.length);
