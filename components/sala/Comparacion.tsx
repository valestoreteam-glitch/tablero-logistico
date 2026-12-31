"use client";

import { useState } from "react";
import { cerradas, lectura, pctDevolucion, textoResumen, type FilaMes } from "@/lib/resumen-mes";
import "./comparacion.css";

const f1 = (n: number) => n.toFixed(1).replace(".", ",");
const mil = (n: number) => n.toLocaleString("es-CO");

/** Plataformas lado a lado. Con una sola, muestra su resumen sin comparar. */
export function Comparacion({ filas, pais, mes, vacio }: { filas: FilaMes[]; pais: string | null; mes: string; vacio: string }) {
  const [copiado, setCopiado] = useState("");
  const con = filas.filter((f) => f.hay);
  const max = Math.max(1, ...con.map((f) => f.despachadas));
  const dice = lectura(filas);
  if (!con.length) return <p className="cm-vacio">{vacio}</p>;
  const copiar = () => {
    navigator.clipboard?.writeText(textoResumen(filas, pais, mes)).then(() => setCopiado("Copiado"), () => setCopiado("No se pudo copiar"));
    window.setTimeout(() => setCopiado(""), 2500);
  };
  return (
    <div className="cm">
      {dice && <p className="cm-dice">{dice}</p>}
      <div className="cm-filas">
        {filas.map((f) => {
          const camino = Math.max(0, f.despachadas - cerradas(f));
          const p = pctDevolucion(f);
          return (
            <article key={f.id} className={`cm-fila ${f.hay ? "" : "cm-apagada"}`} style={{ ["--c" as string]: f.color }}>
              <h3>{f.nombre}</h3>
              {!f.hay ? <p>{f.nota ?? "Sin datos este mes"}</p> : (
                <>
                  <p className="cm-total"><b>{mil(f.despachadas)}</b> guías despachadas</p>
                  <div className="cm-barra" style={{ width: `${Math.max(12, (100 * f.despachadas) / max)}%` }} aria-hidden="true">
                    {f.entregadas > 0 && <i className="cm-e" style={{ flexGrow: f.entregadas }} />}
                    {f.devueltas > 0 && <i className="cm-d" style={{ flexGrow: f.devueltas }} />}
                    {camino > 0 && <i className="cm-k" style={{ flexGrow: camino }} />}
                  </div>
                  <dl>
                    <div className="cm-de"><dt>Entregadas</dt><dd>{mil(f.entregadas)}</dd></div>
                    <div className="cm-dd"><dt>Devueltas</dt><dd>{mil(f.devueltas)}</dd></div>
                    <div className="cm-dk"><dt>Sin cerrar</dt><dd>{mil(camino)}</dd></div>
                  </dl>
                  <p className="cm-pct">{p == null ? "Todavía ninguna cerrada" : <><b>{f1(p)} %</b> de devolución</>}</p>
                </>
              )}
            </article>
          );
        })}
      </div>
      <p className="cm-pie">
        La devolución se saca de las guías ya cerradas (entregadas más devueltas).
        <button type="button" onClick={copiar}>{copiado || "Copiar resumen"}</button>
      </p>
    </div>
  );
}

export function SelectorMes({ mes, texto, onCambio, tope }: { mes: string; texto: string; onCambio: (n: number) => void; tope?: boolean }) {
  return (
    <div className="cm-mes" data-mes={mes}>
      <button type="button" aria-label="Mes anterior" onClick={() => onCambio(-1)}>‹</button>
      <b aria-live="polite">{texto}</b>
      <button type="button" aria-label="Mes siguiente" disabled={tope} onClick={() => onCambio(1)}>›</button>
    </div>
  );
}
