import { armarKpis, estadoKpi } from "@/lib/kpis";
import type { Bolsa } from "@/lib/medir";
import { PAISES, type Est } from "@/lib/paises";

export type TemaMapa = {
  id: "a" | "b" | "c";
  nombre: string;
  fondo: string;
  mar: [string, string];
  tierra: string;
  bordeTierra: string;
  bordePais: string;
  texto: string;
  textoBorde: string;
  ruta: string;
  avion: string;
  avionDetalle: string;
  halo: string;
};

export const TEMAS: Record<TemaMapa["id"], TemaMapa> = {
  a: {
    id: "a", nombre: "Semáforo oscuro", fondo: "#031018", mar: ["#06142e", "#0b2147"], tierra: "#1c2d4a", bordeTierra: "rgba(148,180,220,0.35)",
    bordePais: "#ffffff", texto: "#ffffff", textoBorde: "rgba(3,10,30,0.9)", ruta: "#e2e8f0", avion: "#ffffff", avionDetalle: "#38bdf8", halo: "#38bdf8",
  },
  b: {
    id: "b", nombre: "Mapa claro", fondo: "#0b1730", mar: ["#cfe6fb", "#e6f2fd"], tierra: "#f4f1ea", bordeTierra: "rgba(100,116,139,0.55)",
    bordePais: "#1e293b", texto: "#0f172a", textoBorde: "rgba(255,255,255,0.95)", ruta: "#1e3a8a", avion: "#1e3a8a", avionDetalle: "#f97316", halo: "#93c5fd",
  },
  c: {
    id: "c", nombre: "Volumen de pedidos", fondo: "#05070f", mar: ["#070b18", "#0c1326"], tierra: "#1a1f2e", bordeTierra: "rgba(148,163,184,0.3)",
    bordePais: "#e2e8f0", texto: "#ffffff", textoBorde: "rgba(5,7,15,0.9)", ruta: "#fbbf24", avion: "#fbbf24", avionDetalle: "#ffffff", halo: "#fbbf24",
  },
};

export const SEMAFORO: Record<Est, string> = { verde: "#22c55e", amarillo: "#facc15", rojo: "#ef4444", pendiente: "#64748b" };
const ESCALA = ["#475569", "#1d4ed8", "#3b82f6", "#93c5fd"];

export type Leyenda = { titulo: string; items: { color: string; texto: string }[] };

/** Color de cada país según el estilo elegido y los datos de la base. */
export function coloresMapa(tema: TemaMapa, bolsa: Bolsa | null): { colores: Record<string, string>; leyenda: Leyenda } {
  const colores: Record<string, string> = {};
  if (tema.id === "c") {
    const conteo = Object.fromEntries(PAISES.map((p) => [p.nombre, bolsa ? bolsa.pedidos.filter((x) => x.pais === p.nombre).length : 0]));
    const max = Math.max(1, ...Object.values(conteo));
    for (const p of PAISES) {
      const n = conteo[p.nombre];
      colores[p.nombre] = n === 0 ? ESCALA[0] : n < max * 0.1 ? ESCALA[1] : n < max * 0.5 ? ESCALA[2] : ESCALA[3];
    }
    return {
      colores,
      leyenda: {
        titulo: "Color del país: pedidos en la base",
        items: [
          { color: ESCALA[3], texto: `Muchos (más de ${Math.round(max * 0.5)})` },
          { color: ESCALA[2], texto: "Medio" },
          { color: ESCALA[1], texto: "Pocos" },
          { color: ESCALA[0], texto: "Sin pedidos" },
        ],
      },
    };
  }
  for (const p of PAISES) {
    const k = armarKpis(p.nombre, "Todas", bolsa).find((x) => x.id === "devolucion");
    colores[p.nombre] = SEMAFORO[k && k.valor != null ? estadoKpi(k) : "pendiente"];
  }
  return {
    colores,
    leyenda: {
      titulo: "Color del país: devolución",
      items: [
        { color: SEMAFORO.verde, texto: "Menos del 10 % (cumple la meta)" },
        { color: SEMAFORO.amarillo, texto: "Del 10 % al 15 %" },
        { color: SEMAFORO.rojo, texto: "Más del 15 %" },
        { color: SEMAFORO.pendiente, texto: "Sin datos" },
      ],
    },
  };
}
