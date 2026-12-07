import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoMercator, geoPath } from "d3-geo";

const mundo = JSON.parse(readFileSync("node_modules/world-atlas/countries-110m.json", "utf8"));
const paises = feature(mundo, mundo.objects.countries);
const quiero = {
  "170": "Colombia",
  "320": "Guatemala",
  "340": "Honduras",
  "558": "Nicaragua",
  "188": "Costa Rica",
  "604": "Perú",
  "214": "República Dominicana",
  "218": "Ecuador",
  "862": "Venezuela",
  "152": "Chile",
};
const utiles = paises.features.filter((f) => String(f.id) !== "010");
const fc = { type: "FeatureCollection", features: utiles };
const projection = geoMercator();
projection.fitExtent([[12, 18], [988, 500]], fc);
const ruta = geoPath(projection);
const resto = {
  type: "FeatureCollection",
  features: utiles.filter((f) => !quiero[String(f.id)]),
};
const operacion = utiles.filter((f) => quiero[String(f.id)]).map((f) => {
  const [cx, cy] = ruta.centroid(f);
  return { nombre: quiero[String(f.id)], d: ruta(f), cx: Math.round(cx * 10) / 10, cy: Math.round(cy * 10) / 10 };
});
const salida = { tierra: ruta(resto), paises: operacion };
writeFileSync("data/mundo.json", JSON.stringify(salida));
console.log("tierra", salida.tierra.length, "paises", operacion.length);
