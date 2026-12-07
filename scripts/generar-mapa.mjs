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
const feats = paises.features.filter((f) => quiero[String(f.id)]);
const fc = { type: "FeatureCollection", features: feats };
const projection = geoMercator();
projection.fitExtent([[36, 28], [760, 860]], fc);
const ruta = geoPath(projection);
const salida = feats.map((f) => {
  const [[x0, y0], [x1, y1]] = ruta.bounds(f);
  const [cx, cy] = ruta.centroid(f);
  return {
    nombre: quiero[String(f.id)],
    d: ruta(f),
    cx: Math.round(cx * 10) / 10,
    cy: Math.round(cy * 10) / 10,
    ancho: Math.round((x1 - x0) * 10) / 10,
    alto: Math.round((y1 - y0) * 10) / 10,
  };
});
writeFileSync("data/mapa.json", JSON.stringify(salida));
console.log(salida.map((p) => `${p.nombre} ${p.ancho}x${p.alto} @ ${p.cx},${p.cy}`).join("\n"));
