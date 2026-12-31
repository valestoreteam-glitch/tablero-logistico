"use client";

import { useMemo, useState } from "react";
import type { Bolsa } from "@/lib/medir";
import { PLATAFORMAS } from "@/lib/plataformas";
import { plataformasDe } from "@/lib/plataformas-pais";
import { estadoInfo, lineaDeTiempo, useMovimientos, type Movimiento } from "@/lib/movimientos";

const nombrePlataforma = (id: string) => PLATAFORMAS.find((p) => p.id === id)?.nombre ?? id;
const colorPlataforma = (id: string) => PLATAFORMAS.find((p) => p.id === id)?.color ?? "#94a3b8";

function cuando(iso: string) {
  const t = Date.parse(iso);
  if (isNaN(t)) return "";
  const d = new Date(t);
  const dia = d.toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "2-digit", month: "short" });
  const hora = d.toLocaleTimeString("es-CO", { timeZone: "America/Bogota", hour: "2-digit", minute: "2-digit", hour12: false });
  return `${dia} · ${hora}`;
}

/** Movimientos en vivo: cada cambio de estado de guía o pedido que avisan Mastershop, DroPanas y Drop. */
export function Movimientos({ bolsa, demo, pais, elegida, onPlataforma: setPlat }: {
  bolsa: Bolsa | null; demo: boolean; pais: string | null; elegida: string; onPlataforma: (id: string) => void;
}) {
  const { feed, historico, estado, reales } = useMovimientos(demo, bolsa);
  const [busca, setBusca] = useState("");
  // Un botón por cada plataforma del país, aunque todavía no tenga guías.
  const plataformas = useMemo(() => {
    const delPais = plataformasDe(pais);
    return [...delPais, ...new Set(feed.filter((m) => !pais || m.pais === pais).map((m) => m.plataforma).filter((p) => !delPais.includes(p)))];
  }, [feed, pais]);
  const plat = plataformas.includes(elegida) ? elegida : "todas";
  // Una fila por guía, con su último estado. Los pasos se ven al tocarla.
  const visibles = useMemo(() => {
    const porGuia = new Map<string, { m: Movimiento; pasos: number }>();
    for (const m of feed) {
      if ((plat !== "todas" && m.plataforma !== plat) || (pais && m.pais !== pais)) continue;
      const k = `${m.plataforma}|${m.numero_guia || m.pedido_externo || m.id}`;
      const f = porGuia.get(k);
      if (f) f.pasos += 1;
      else porGuia.set(k, { m, pasos: 1 });
    }
    return [...porGuia.values()].slice(0, 40);
  }, [feed, plat, pais]);
  const linea = useMemo(() => lineaDeTiempo(busca, feed, historico), [busca, feed, historico]);
  const guias = useMemo(() => {
    const g = new Map<string, Movimiento[]>();
    for (const m of linea) { const k = m.numero_guia || m.pedido_externo || "?"; g.set(k, [...(g.get(k) ?? []), m]); }
    return [...g.entries()].slice(0, 4);
  }, [linea]);

  return (
    <section className="vidrio h-mov">
      <div className="h-mov-cab">
        <h2>Movimientos de guías en vivo {pais ? `· ${pais}` : ""}</h2>
        {plataformas.length > 1 && <div className="h-mov-filtros">
          <button className={plat === "todas" ? "on" : ""} onClick={() => setPlat("todas")}>Todas</button>
          {plataformas.map((p) => (
            <button key={p} className={plat === p ? "on" : ""} style={{ ["--c" as string]: colorPlataforma(p) }} onClick={() => setPlat(p)}>
              {nombrePlataforma(p)}
            </button>
          ))}
        </div>}
        <input className="h-mov-busca" placeholder="Buscar guía o pedido…" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>

      {busca.trim() ? (
        <div className="h-mov-tiempo">
          {guias.length === 0 && <p className="ayuda">No hay movimientos para “{busca}”.</p>}
          {guias.map(([guia, pasos]) => (
            <div key={guia} className="h-mov-guia">
              <p className="h-mov-guia-cab">
                <b>Guía {guia}</b>
                <span>{nombrePlataforma(pasos[0].plataforma)} · {pasos[0].pais ?? ""} {pasos[0].transportadora ? `· ${pasos[0].transportadora}` : ""} {pasos[0].ciudad ? `· ${pasos[0].ciudad}` : ""}</span>
                {pasos.some((p) => p.reconstruido) && <em>reconstruido con las fechas guardadas</em>}
              </p>
              <ol>
                {pasos.map((m) => {
                  const e = estadoInfo(m.estado);
                  return (
                    <li key={m.id} style={{ ["--c" as string]: e.color }}>
                      <span className="h-mov-punto" />
                      <b>{e.nombre}</b>
                      {m.estado_original && m.estado_original.toLowerCase() !== e.nombre.toLowerCase() && <small>“{m.estado_original}”</small>}
                      {m.detalle && <small>{m.detalle}</small>}
                      <time>{cuando(m.ocurrio)}</time>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      ) : visibles.length === 0 ? (
        <p className="ayuda">
          {estado === "cargando" ? "Cargando movimientos…"
            : estado === "sin_tabla" ? "No se pudo leer el historial de movimientos de la base."
            : plat !== "todas" ? `Todavía no llegan guías de ${nombrePlataforma(plat)}${pais ? ` en ${pais}` : ""}. Cuando entre la primera, aparece aquí.`
            : "Escuchando avisos de Mastershop, DroPanas y Drop. El próximo cambio de estado aparece aquí al instante."}
        </p>
      ) : (
        <ul className="h-mov-lista">
          {visibles.map(({ m, pasos }) => {
            const e = estadoInfo(m.estado);
            return (
              <li key={m.id} style={{ ["--c" as string]: e.color, ["--p" as string]: colorPlataforma(m.plataforma) }}
                  onClick={() => setBusca(m.numero_guia || m.pedido_externo || "")}>
                <time>{cuando(m.ocurrio)}</time>
                <span className="h-mov-plat">{nombrePlataforma(m.plataforma)}</span>
                <span className="h-mov-estado">{e.nombre}</span>
                <span className="h-mov-guia-n">{m.numero_guia ? `Guía ${m.numero_guia}` : `Pedido ${m.pedido_externo ?? ""}`}{pasos > 1 && <em> · {pasos} movimientos</em>}</span>
                <span className="h-mov-donde">{[m.transportadora, m.ciudad, m.pais].filter(Boolean).join(" · ")}</span>
                {m.detalle && <small>{m.detalle}</small>}
              </li>
            );
          })}
        </ul>
      )}
      <p className="h-mov-pie">
        {reales ? "Cada fila es una guía con su último estado. Toque una fila para ver todos sus movimientos." : "Modo demostración: movimientos ficticios."}
      </p>
    </section>
  );
}
