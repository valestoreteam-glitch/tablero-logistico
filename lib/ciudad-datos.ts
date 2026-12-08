import type { Bolsa } from "@/lib/medir";

export type Deposito = { nombre: string; pedidos: number; transito: number; novedades: number };
export type Vuelo = { id: string; destino: string; codigo: string; novedad: boolean };
export type Ciudad = {
  pedidosHoy: number;
  pedidos30: number;
  porDespachar: number;
  transito: number;
  novedades: number;
  entregados30: number;
  depositos: Deposito[];
  otras: Deposito;
  vuelos: Vuelo[];
};

const fechaBogota = (menos = 0) => new Date(Date.now() - menos * 864e5).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
const limpio = (s: string | null | undefined) => (s ?? "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const titulo = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
export const codigo = (s: string) => limpio(s).replace(/[^a-z]/g, "").slice(0, 3).toUpperCase() || "---";

/** Resume la base en lo que muestra la ciudad logística: centro, despachos, novedades y un depósito por ciudad. */
export function armarCiudad(bolsa: Bolsa | null, pais: string, maxDepositos = 6): Ciudad | null {
  if (!bolsa) return null;
  const porPais = pais === "Todos";
  const lugar = (x: { pais: string; ciudad?: string | null }) => (porPais ? x.pais : x.ciudad);
  const hoy = fechaBogota();
  const desde = fechaBogota(30);
  const enPais = <T extends { pais: string }>(x: T) => pais === "Todos" || x.pais === pais;
  const pedidos = bolsa.pedidos.filter(enPais);
  const guias = bolsa.guias.filter(enPais);
  const novedades = bolsa.novedades.filter(enPais).filter((n) => n.resultado !== "solucionada" && n.resultado !== "redireccionada");
  const recientes = pedidos.filter((p) => (p.fecha_pedido ?? "") >= desde);
  const conGuia = new Set(guias.map((g) => g.pedido_externo).filter(Boolean));
  const abiertas = guias.filter((g) => !g.fecha_estado_final && !["entregado", "devuelto", "entregada", "devuelta"].includes(limpio(g.estado)));
  const conNovedad = new Set(novedades.map((n) => n.numero_guia).filter(Boolean));

  const mapa = new Map<string, Deposito>();
  const sumar = (ciudad: string | null | undefined, k: "pedidos" | "transito" | "novedades") => {
    const c = limpio(ciudad);
    if (!c) return;
    const d = mapa.get(c) ?? { nombre: titulo(ciudad!.trim()), pedidos: 0, transito: 0, novedades: 0 };
    d[k] += 1;
    mapa.set(c, d);
  };
  recientes.forEach((p) => sumar(lugar(p), "pedidos"));
  abiertas.forEach((g) => sumar(lugar(g), "transito"));
  novedades.forEach((n) => sumar(lugar(n), "novedades"));
  const orden = [...mapa.values()].sort((a, b) => b.pedidos + b.transito - (a.pedidos + a.transito));
  const depositos = orden.slice(0, maxDepositos);
  const resto = orden.slice(maxDepositos);
  const otras: Deposito = {
    nombre: porPais ? "Otros países" : "Otras ciudades",
    pedidos: resto.reduce((a, d) => a + d.pedidos, 0),
    transito: resto.reduce((a, d) => a + d.transito, 0),
    novedades: resto.reduce((a, d) => a + d.novedades, 0),
  };

  const vuelos: Vuelo[] = abiertas
    .slice()
    .sort((a, b) => (b.fecha_creacion ?? "").localeCompare(a.fecha_creacion ?? ""))
    .slice(0, 12)
    .map((g) => {
      const ciudad = titulo((lugar(g) ?? "").trim());
      const dep = depositos.find((d) => limpio(d.nombre) === limpio(ciudad));
      const destino = dep ? dep.nombre : porPais ? "Otros países" : "Otras ciudades";
      const id = String(g.pedido_externo || g.numero_guia || "").slice(-6);
      return { id, destino, codigo: codigo(ciudad), novedad: !!g.numero_guia && conNovedad.has(g.numero_guia) };
    });

  return {
    pedidosHoy: pedidos.filter((p) => p.fecha_pedido?.slice(0, 10) === hoy).length,
    pedidos30: recientes.length,
    porDespachar: recientes.filter((p) => p.pedido_externo && !conGuia.has(p.pedido_externo)).length,
    transito: abiertas.length,
    novedades: novedades.length,
    entregados30: bolsa.entregas.filter(enPais).filter((e) => e.resultado === "entregado" && (e.fecha_final ?? "") >= desde).length,
    depositos,
    otras,
    vuelos,
  };
}
