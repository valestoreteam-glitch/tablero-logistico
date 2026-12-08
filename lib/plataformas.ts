import type { Bolsa } from "@/lib/medir";

export type Plataforma = {
  id: string;
  nombre: string;
  tipo: "Plataforma" | "Transportadora";
  color: string;
  paises: string;
  logo: string;
  /** Logos oscuros se muestran sobre fondo claro. */
  fondo: string;
  /** Cómo se reconoce en la base: por plataforma o por transportadora. */
  campo: "plataforma" | "transportadora";
  claves: string[];
};

/** Logos oficiales, tomados del sitio de cada plataforma. */
export const PLATAFORMAS: Plataforma[] = [
  { id: "mastershop", nombre: "Mastershop", tipo: "Plataforma", color: "#38bdf8", paises: "Colombia y Perú", logo: "https://cdn.bemaster.com/mastershop/media/icons/mastershop-black.svg", fondo: "#ffffff", campo: "plataforma", claves: ["mastershop"] },
  { id: "effi", nombre: "Effi", tipo: "Plataforma", color: "#f472b6", paises: "Colombia, Guatemala, Costa Rica, Ecuador y República Dominicana", logo: "https://effi.com.co/public/images/logos/logo_effi_80.png", fondo: "#ffffff", campo: "plataforma", claves: ["effi"] },
  { id: "dropanas", nombre: "DroPanas", tipo: "Plataforma", color: "#facc15", paises: "Venezuela", logo: "https://dropanas.com/wp-content/uploads/2024/07/descarga-1-1024x254.png", fondo: "#ffffff", campo: "plataforma", claves: ["dropanas"] },
  { id: "dropi", nombre: "Dropi", tipo: "Plataforma", color: "#fb923c", paises: "Ecuador, Chile y Colombia", logo: "https://cdn.prod.website-files.com/6a85fd3e9f4ce058176ddee0/6a85fd3e9f4ce058176ddef0_Logo-dropi-Horizontal.svg", fondo: "#ffffff", campo: "plataforma", claves: ["dropi"] },
  { id: "drop", nombre: "Drop (Boxful)", tipo: "Plataforma", color: "#a78bfa", paises: "Guatemala, Honduras y Nicaragua", logo: "https://goboxful.com/guatemala/wp-content/uploads/sites/5/2025/06/2800.webp", fondo: "#ffffff", campo: "plataforma", claves: ["drop", "boxful"] },
  { id: "swayp", nombre: "Swayp", tipo: "Transportadora", color: "#34d399", paises: "Colombia, bodegas Unmerco", logo: "https://www.swayp.co/assets/images/logo/logo-new.png", fondo: "#ffffff", campo: "transportadora", claves: ["swayp"] },
];

export function plataformaPorId(id: string): Plataforma | undefined {
  return PLATAFORMAS.find((p) => p.id === id);
}

export type ResumenPlataforma = {
  pedidos: number;
  pedidosHoy: number;
  guias: number;
  novedadesAbiertas: number;
  entregadas: number;
  devueltas: number;
  ultima: string | null;
  porPais: { pais: string; pedidos: number; guias: number }[];
  serie: number[];
};

function hoyBogota(menosDias = 0): string {
  return new Date(Date.now() - menosDias * 864e5).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
}

export function resumenPlataforma(bolsa: Bolsa | null, p: Plataforma): ResumenPlataforma | null {
  if (!bolsa) return null;
  const es = (fila: { plataforma: string; transportadora?: string | null }) => {
    const v = String((p.campo === "plataforma" ? fila.plataforma : fila.transportadora) ?? "").toLowerCase().trim();
    return p.claves.some((c) => (p.campo === "plataforma" ? v === c : v.includes(c)));
  };
  const pedidos = p.campo === "plataforma" ? bolsa.pedidos.filter(es) : [];
  const guias = bolsa.guias.filter(es);
  const novedades = bolsa.novedades.filter(es);
  const entregas = bolsa.entregas.filter(es);
  const hoy = hoyBogota();
  const dias = Array.from({ length: 30 }, (_, i) => hoyBogota(29 - i));
  const indice = new Map(dias.map((d, i) => [d, i]));
  const serie = dias.map(() => 0);
  const fechas: string[] = [];
  const paises = new Map<string, { pedidos: number; guias: number }>();
  const sumar = (pais: string, k: "pedidos" | "guias") => {
    const f = paises.get(pais || "Sin país") ?? { pedidos: 0, guias: 0 };
    f[k] += 1;
    paises.set(pais || "Sin país", f);
  };
  for (const x of pedidos) {
    sumar(x.pais, "pedidos");
    if (x.fecha_pedido) {
      fechas.push(x.fecha_pedido);
      const i = indice.get(x.fecha_pedido.slice(0, 10));
      if (i != null) serie[i] += 1;
    }
  }
  for (const g of guias) {
    sumar(g.pais, "guias");
    if (g.fecha_creacion) {
      fechas.push(g.fecha_creacion);
      if (p.campo === "transportadora") {
        const i = indice.get(g.fecha_creacion.slice(0, 10));
        if (i != null) serie[i] += 1;
      }
    }
  }
  fechas.sort();
  return {
    pedidos: pedidos.length,
    pedidosHoy: pedidos.filter((x) => x.fecha_pedido?.slice(0, 10) === hoy).length,
    guias: guias.length,
    novedadesAbiertas: novedades.filter((n) => n.resultado !== "solucionada" && n.resultado !== "redireccionada").length,
    entregadas: entregas.filter((e) => e.resultado === "entregado").length,
    devueltas: entregas.filter((e) => e.resultado === "devuelto").length,
    ultima: fechas.length ? fechas[fechas.length - 1] : null,
    porPais: [...paises.entries()].map(([pais, v]) => ({ pais, ...v })).sort((a, b) => b.pedidos + b.guias - (a.pedidos + a.guias)),
    serie,
  };
}
