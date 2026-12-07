"use client";

import mundo from "@/data/mundo.json";
import { f1 } from "@/lib/formato";
import { estadoKpi, kpiDe } from "@/lib/kpis";
import type { Bolsa } from "@/lib/medir";
import { PAISES } from "@/lib/paises";

const COLOR: Record<string, string> = { verde: "#fbbf24", amarillo: "#fb923c", rojo: "#f97316", pendiente: "#334155" };
const BANDERAS = Object.fromEntries(PAISES.map((p) => [p.nombre, p.bandera]));

export function MapaPaises({ bolsa, pais, alElegir }: { bolsa: Bolsa | null; pais: string; alElegir: (nombre: string) => void }) {
  return (
    <svg className="mapa" viewBox="0 0 1000 520" role="img" aria-label="Mapa de los países donde opera la tienda">
      <rect width="1000" height="520" fill="rgba(4,16,40,.35)" rx="16" />
      <path d={mundo.tierra} fill="#0c2a52" stroke="#1d4e89" strokeWidth="0.6" />
      {mundo.paises.map((p) => {
        const dev = kpiDe(p.nombre, "devolucion", bolsa);
        const estado = estadoKpi(dev);
        const fill = COLOR[estado];
        return (
          <g key={p.nombre} className="pais-mapa" data-pais={p.nombre} onClick={() => alElegir(p.nombre)}>
            <path d={p.d} fill={fill} stroke={pais === p.nombre ? "#fff" : "#ffedd5"} strokeWidth={pais === p.nombre ? 1.6 : 0.6} style={{ filter: `drop-shadow(0 0 4px ${fill})` }}>
              <title>{`${p.nombre}. Devolución: ${dev.valor == null ? "sin dato" : `${f1(dev.valor)} %`}`}</title>
            </path>
            <circle cx={p.cx} cy={p.cy} r="16" fill="transparent" />
            <text className="etiqueta" x={p.cx} y={p.cy} textAnchor="middle">{BANDERAS[p.nombre]}</text>
          </g>
        );
      })}
    </svg>
  );
}
