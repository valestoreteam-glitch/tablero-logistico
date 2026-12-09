"use client";

import { useMemo, useRef, useState } from "react";
import { armarCiudad, type Deposito } from "@/lib/ciudad-datos";
import { miles } from "@/lib/formato";
import { PAISES } from "@/lib/paises";
import { useLineaODemo } from "@/lib/demo";
import { Navegacion } from "@/components/agentes/comun";

/** Marca que se muestra arriba. Cuando haya clientes, saldrá de su configuración. */
const MARCA = "VALESTORETEAM";

const TW = 64;
const TH = 32;
type P = [number, number];
const iso = (gx: number, gy: number, z = 0): P => [((gx - gy) * TW) / 2, ((gx + gy) * TH) / 2 - z];
const pts = (l: P[]) => l.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

const AZUL = { techo: "#4d7ee6", izq: "#2b5cc7", der: "#1e44a0", franja: "#a9c2f5" };
const GRIS = { techo: "#c9d3e3", izq: "#aab6cb", der: "#8f9bb2", franja: "#e7ecf4" };

function Caja({ gx, gy, w, d, h, c = AZUL, franja = true }: { gx: number; gy: number; w: number; d: number; h: number; c?: typeof AZUL; franja?: boolean }) {
  const t = [iso(gx, gy, h), iso(gx + w, gy, h), iso(gx + w, gy + d, h), iso(gx, gy + d, h)];
  const izq = [iso(gx, gy + d, h), iso(gx + w, gy + d, h), iso(gx + w, gy + d, 0), iso(gx, gy + d, 0)];
  const der = [iso(gx + w, gy, h), iso(gx + w, gy + d, h), iso(gx + w, gy + d, 0), iso(gx + w, gy, 0)];
  const f1 = h * 0.42, f2 = h * 0.56;
  const banda = [iso(gx, gy + d, f2), iso(gx + w, gy + d, f2), iso(gx + w, gy + d, f1), iso(gx, gy + d, f1)];
  const banda2 = [iso(gx + w, gy, f2), iso(gx + w, gy + d, f2), iso(gx + w, gy + d, f1), iso(gx + w, gy, f1)];
  return (
    <g>
      <polygon points={pts([iso(gx, gy + d), iso(gx + w, gy + d), iso(gx + w + 0.4, gy + d + 0.4), iso(gx + 0.4, gy + d + 0.4)])} fill="rgba(30,50,90,0.12)" />
      <polygon points={pts(izq)} fill={c.izq} />
      <polygon points={pts(der)} fill={c.der} />
      {franja && <polygon points={pts(banda)} fill={c.franja} opacity={0.85} />}
      {franja && <polygon points={pts(banda2)} fill={c.franja} opacity={0.6} />}
      <polygon points={pts(t)} fill={c.techo} />
    </g>
  );
}

function Arbol({ gx, gy }: { gx: number; gy: number }) {
  const [x, y] = iso(gx, gy);
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-1.5} y={-10} width={3} height={10} fill="#7b8794" />
      <polygon points="0,-30 10,-16 0,-10 -10,-16" fill="#34d399" />
      <polygon points="0,-30 10,-16 0,-10" fill="#10b981" />
    </g>
  );
}

function Etiqueta({ x, y, titulo, sub, fuerte = false, acento }: { x: number; y: number; titulo: string; sub: string; fuerte?: boolean; acento?: string }) {
  const ancho = Math.max(titulo.length * 8.2, sub.length * 7) + 26;
  return (
    <g transform={`translate(${x - ancho / 2},${y})`} className="c-etiqueta">
      <rect width={ancho} height={44} rx={9} fill={fuerte ? "#1d4ed8" : "#ffffff"} stroke={fuerte ? "none" : "#e2e8f0"} />
      {acento && <rect width={4} height={44} rx={2} fill={acento} />}
      <text x={13} y={19} className="c-titulo" fill={fuerte ? "#ffffff" : "#0f172a"}>{titulo}</text>
      <text x={13} y={35} className="c-sub" fill={fuerte ? "#dbeafe" : "#64748b"}>{sub}</text>
    </g>
  );
}

const SITIOS: P[] = [[11, -5], [12, -1], [11, 3], [8, 7], [3, 9], [-2, 9], [-7, 6], [-7, 1], [-6, -4], [2, -7]];
const OTRAS: P = [8, -8];
const CENTRO: P = [0, -1];
const DESPACHOS: P = [5, -1];
const NOVEDADES: P = [-1, 5];

function ruta(desde: P, hasta: P): string {
  const a = iso(desde[0], desde[1]);
  const m = iso(hasta[0], desde[1]);
  const b = iso(hasta[0], hasta[1]);
  return `M${a[0]},${a[1]} L${m[0]},${m[1]} L${b[0]},${b[1]}`;
}

function Calle({ d }: { d: string }) {
  return (
    <g>
      <path d={d} className="c-calle" />
      <path d={d} className="c-calle-linea" />
    </g>
  );
}

function Avion({ d, texto, retraso, novedad }: { d: string; texto: string; retraso: number; novedad: boolean }) {
  const dur = 7 + (retraso % 3);
  return (
    <g>
      <animateMotion dur={`${dur}s`} begin={`${-retraso}s`} repeatCount="indefinite" path={d} rotate="0" />
      <g transform="translate(0,-14)">
        <path d="M-9,2 L9,-2 L11,0 L9,2 L-9,-2 Z M-2,-1 L3,-9 L6,-9 L3,-1 Z M-2,1 L3,9 L6,9 L3,1 Z M-9,-1 L-12,-5 L-10,-5 L-6,-1 Z" fill={novedad ? "#f59e0b" : "#1d4ed8"} stroke="#ffffff" strokeWidth={0.8} />
        <g transform="translate(14,-20)">
          <rect width={texto.length * 6.4 + 12} height={17} rx={8.5} fill="#ffffff" stroke={novedad ? "#f59e0b" : "#bfdbfe"} />
          <text x={6} y={12} className="c-vuelo">{texto}</text>
        </g>
      </g>
    </g>
  );
}

export function CiudadLogistica() {
  const linea = useLineaODemo();
  const [pais, setPais] = useState("Todos");
  const [zoom, setZoom] = useState(1);
  const [mover, setMover] = useState<P>([0, 0]);
  const arrastre = useRef<{ x: number; y: number; m: P } | null>(null);
  const c = useMemo(() => armarCiudad(linea.bolsa, pais, pais === "Todos" ? 10 : 6), [linea.bolsa, pais]);
  const vivo = linea.estado === "en_vivo";

  const depositos: { dep: Deposito; sitio: P }[] = c ? c.depositos.map((dep, i) => ({ dep, sitio: SITIOS[i] })) : [];
  if (c && c.otras.pedidos + c.otras.transito > 0) depositos.push({ dep: c.otras, sitio: OTRAS });
  const esOtras = (n: string) => n === "Otras ciudades" || n === "Otros países";
  const destino = (nombre: string) => depositos.find((x) => x.dep.nombre === nombre)?.sitio ?? OTRAS;

  return (
    <main className="ciudad">
      <Navegacion />
      <header className="c-cabeza">
        <div>
          <p className="c-ojo">{MARCA} · CIUDAD LOGÍSTICA {linea.demo && <span className="c-demo">Modo demostración · pedidos ficticios</span>}</p>
          <h1>Pedidos en movimiento</h1>
        </div>
        <div className="c-paises">
          {["Todos", ...PAISES.map((p) => p.nombre)].map((n) => (
            <button key={n} className={pais === n ? "on" : ""} onClick={() => setPais(n)}>{n === "Todos" ? "Todos los países" : n}</button>
          ))}
        </div>
      </header>

      <section className="c-kpis">
        {[
          ["Pedidos hoy", c?.pedidosHoy],
          ["Pedidos 30 días", c?.pedidos30],
          ["Por despachar", c?.porDespachar],
          ["En tránsito", c?.transito],
          ["Novedades abiertas", c?.novedades],
          ["Entregados 30 días", c?.entregados30],
        ].map(([n, v]) => (
          <div key={n as string} className="c-kpi"><b>{v == null ? "…" : miles(v as number)}</b><span>{n}</span></div>
        ))}
      </section>

      <section
        className="c-lienzo"
        onPointerDown={(e) => { arrastre.current = { x: e.clientX, y: e.clientY, m: mover }; }}
        onPointerMove={(e) => { const a = arrastre.current; if (a) setMover([a.m[0] + (e.clientX - a.x) / zoom, a.m[1] + (e.clientY - a.y) / zoom]); }}
        onPointerUp={() => { arrastre.current = null; }}
        onPointerLeave={() => { arrastre.current = null; }}
      >
        <div className="c-leyenda">
          <span className={vivo ? "c-envivo" : "c-envivo off"}>{vivo ? "En vivo" : "Conectando"}</span>
          <span><i style={{ background: "#1d4ed8" }} />Pedido en camino</span>
          <span><i style={{ background: "#f59e0b" }} />Con novedad</span>
          <span><i style={{ background: "#4d7ee6", borderRadius: 2 }} />Depósito por ciudad</span>
        </div>
        <div className="c-zoom">
          <button onClick={() => setZoom((z) => Math.min(2.2, z + 0.2))} aria-label="Acercar">+</button>
          <button onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))} aria-label="Alejar">−</button>
          <button onClick={() => { setZoom(1); setMover([0, 0]); }} aria-label="Restablecer">1:1</button>
        </div>
        <svg viewBox="-430 -250 900 540" className="c-svg" role="img" aria-label="Ciudad logística con pedidos en movimiento">
          <defs>
            <pattern id="c-rejilla" width={TW} height={TH} patternUnits="userSpaceOnUse">
              <path d={`M0,${TH / 2} L${TW / 2},0 L${TW},${TH / 2} L${TW / 2},${TH} Z`} fill="none" stroke="#dfe6f0" strokeWidth={1} />
            </pattern>
          </defs>
          <g transform={`scale(${zoom}) translate(${mover[0]},${mover[1]})`}>
            <rect x={-1400} y={-900} width={2800} height={1800} fill="url(#c-rejilla)" />
            <Calle d={ruta(CENTRO, DESPACHOS)} />
            <Calle d={ruta(CENTRO, NOVEDADES)} />
            {depositos.map(({ dep, sitio }) => <Calle key={dep.nombre} d={ruta(DESPACHOS, sitio)} />)}

            {[[-4, -4], [3, -5], [-5, 2], [6, 4], [14, 1], [5, 10], [-4, 10], [13, -8]].map(([x, y]) => <Arbol key={`${x},${y}`} gx={x} gy={y} />)}

            <Caja gx={NOVEDADES[0] - 1.5} gy={NOVEDADES[1] - 1} w={3} d={2} h={26} c={GRIS} />
            <Caja gx={CENTRO[0] - 2} gy={CENTRO[1] - 1.5} w={4} d={3} h={52} />
            <Caja gx={DESPACHOS[0] - 1.5} gy={DESPACHOS[1] - 1} w={3} d={2} h={30} c={GRIS} />
            {depositos.map(({ dep, sitio }) => (
              <Caja key={dep.nombre} gx={sitio[0] - 0.7} gy={sitio[1] - 0.7} w={1.4} d={1.4} h={esOtras(dep.nombre) ? 16 : 22} franja={false} />
            ))}

            {c?.vuelos.map((v, i) => (
              <Avion key={`${v.id}-${i}`} d={ruta(DESPACHOS, destino(v.destino))} texto={`#${v.id} → ${v.codigo}`} retraso={i * 0.85} novedad={v.novedad} />
            ))}

            {(() => {
              const [x, y] = iso(CENTRO[0], CENTRO[1], 52);
              return <Etiqueta x={x} y={y - 110} titulo="Centro de pedidos" sub={c ? `${miles(c.pedidosHoy)} hoy · ${miles(c.pedidos30)} en 30 días` : "Leyendo la base…"} fuerte />;
            })()}
            {(() => {
              const [x, y] = iso(DESPACHOS[0], DESPACHOS[1], 30);
              return <Etiqueta x={x} y={y - 80} titulo="Despachos" sub={c ? `${miles(c.porDespachar)} por despachar` : "…"} />;
            })()}
            {(() => {
              const [x, y] = iso(NOVEDADES[0], NOVEDADES[1], 26);
              return <Etiqueta x={x} y={y - 74} titulo="Novedades" sub={c ? `${miles(c.novedades)} abiertas` : "…"} acento="#f59e0b" />;
            })()}
            {depositos.map(({ dep, sitio }) => {
              const [x, y] = iso(sitio[0], sitio[1], 22);
              return <Etiqueta key={`e-${dep.nombre}`} x={x} y={y - 66} titulo={dep.nombre.toUpperCase()} sub={`${miles(dep.pedidos)} pedidos · ${miles(dep.transito)} en camino`} acento={dep.novedades > 0 ? "#f59e0b" : undefined} />;
            })}
          </g>
        </svg>
        {c && c.depositos.length === 0 && <p className="c-vacio">No hay pedidos con ciudad para {pais} en los últimos 30 días.</p>}
      </section>
      <p className="c-pie">{linea.demo ? "Modo demostración: pedidos ficticios generados en pantalla, no se guardan en la base. Quita ?demo=1 de la dirección para ver los datos reales." : "Datos reales de la base vale-logistica."} Los aviones son las guías abiertas más recientes; la etiqueta muestra el pedido y la ciudad de destino.</p>
    </main>
  );
}
