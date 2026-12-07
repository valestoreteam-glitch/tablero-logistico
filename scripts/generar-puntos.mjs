import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";

const mundo = JSON.parse(readFileSync("node_modules/world-atlas/countries-110m.json", "utf8"));
const geo = feature(mundo, mundo.objects.countries);
const puntos = [];
for (const f of geo.features) {
  const poligonos = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poligono of poligonos) {
    for (const anillo of poligono) {
      for (let i = 0; i < anillo.length; i += 2) {
        const [lon, lat] = anillo[i];
        if (lat < -56) continue;
        puntos.push([Math.round(lat * 100) / 100, Math.round(lon * 100) / 100]);
      }
    }
  }
}
writeFileSync("data/puntos-globo.json", JSON.stringify(puntos));
console.log(puntos.length);
