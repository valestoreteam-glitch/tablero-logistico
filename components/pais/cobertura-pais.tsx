"use client";

import { useMemo, useState } from "react";
import type { DatosCob, LugarCob } from "@/lib/cobertura-lugares";
import { limpio } from "@/lib/leer-direccion";
import { COL, type Est } from "@/lib/paises";

const GRUPOS: { k: Est; n: string }[] = [{ k: "verde", n: "Llega a domicilio" }, { k: "amarillo", n: "Llega con condiciones o a una parte" }, { k: "rojo", n: "No llega" }];
const SOLO = ["llega a domicilio", "solo punto de encuentro", "no llega", "por confirmar", "en prueba", "retiro en agencia"];
const cuantos = (n: number) => `${n.toLocaleString("es-CO")} ${n === 1 ? "lugar" : "lugares"}`;

/** Todos los lugares de un país, por transportadora y tipo de entrega. `uno` y `varios`: "municipio" y "municipios". */
export function CoberturaPais({ datos, pais, uno, varios, division = "departamento" }: { datos: DatosCob; pais: string; uno: string; varios: string; division?: string }) {
  const [tr, setTr] = useState("Todas");
  const [busca, setBusca] = useState("");
  const [sel, setSel] = useState<LugarCob | null>(null);
  const k = datos.transportadoras.indexOf(tr);
  const estado = (l: LugarCob) => {
    // En "Todas" cuenta la mejor opción de cada lugar.
    const mejor = new Map<string, number>();
    for (const f of k < 0 ? l.filas.flat() : l.filas[k] ?? []) { const c = limpio(f[0]), v = f[1] === 2 ? 9 : f[1]; mejor.set(c, Math.min(mejor.get(c) ?? 9, v)); }
    const v = [...mejor], pobs = v.filter(([c]) => c), si = pobs.filter(([, x]) => x < 9).length, general = mejor.get("");
    const color: Est = v.every(([, x]) => x === 9) ? "rojo" : general === 0 || v.every(([, x]) => x === 0) ? "verde" : "amarillo";
    return { color, texto: color === "rojo" ? "no llega" : pobs.length ? cuantos(si) : general ? SOLO[general] : "a domicilio" };
  };
  const lista = useMemo(() => datos.lugares.filter((l) => limpio(`${l.nombre} ${(l.alias ?? []).join(" ")} ${l.deps.join(" ")}`).includes(limpio(busca))), [busca, datos]);
  /** Tabla de lo que está en pantalla (transportadora y búsqueda). Con ";" y marca UTF-8, Excel en español la abre en columnas. */
  const descargar = () => {
    const celda = (x = "") => `"${x.replace(/"/g, '""')}"`;
    const filas = lista.flatMap((l) => datos.transportadoras.flatMap((t, i) => (k < 0 || k === i ? (l.filas[i] ?? []).map((f) => [l.deps.join(" o "), l.nombre, f[0] || "General", t, SOLO[f[1]], ...(f[1] === 2 ? ["", ""] : [datos.tiempos[f[2]], datos.dias[f[3]]]), f[4], f[5], f[6]]) : [])));
    const mayus = (x: string) => x[0].toUpperCase() + x.slice(1);
    const texto = [[mayus(division), mayus(uno), "Lugar", "Transportadora", "Entrega", "Tiempo", "Días de visita", "Punto de encuentro", "Zona roja", "Condición"], ...filas].map((f) => f.map((x) => celda(x)).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", texto], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `Cobertura ${pais}${k < 0 ? "" : ` ${tr}`}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>Cobertura por {uno}</h2>
      <p className="nota">{datos.lugares.length} {varios}.{datos.transportadoras.length > 1 ? " Escoja una transportadora para ver a cuáles llega." : ""}</p>
      <div className="fila-controles">
        <input aria-label={`Buscar ${uno} o ${division}`} placeholder={`Buscar ${uno} o ${division}`} value={busca} onChange={(e) => { setBusca(e.target.value); setSel(null); }} style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(34,211,238,.45)", background: "#06122a", color: "inherit", font: "inherit", fontSize: 16, width: "min(100%, 320px)" }} />
        <button className="boton" onClick={descargar} disabled={!lista.length}>Descargar para Excel</button>
      </div>
      {datos.transportadoras.length > 1 && <div className="fila-controles">{["Todas", ...datos.transportadoras].map((t) => <button key={t} className={`chip ${t === tr ? "activo" : ""}`} aria-pressed={t === tr} onClick={() => setTr(t)}>{t}</button>)}</div>}
      <p className="nota" style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px" }}>{GRUPOS.map((g) => <span key={g.k}><b style={{ color: COL[g.k] }}>●</b> {g.n}: {lista.filter((l) => estado(l).color === g.k).length}</span>)}</p>
      {sel && (
        <div className="caja" style={{ cursor: "default", margin: "10px 0" }} aria-live="polite">
          <div style={{ fontWeight: 800, fontSize: 17 }}>{sel.nombre} · {sel.deps.join(" o ")}</div>
          {datos.transportadoras.map((t, i) => {
            const f = sel.filas[i] ?? [], no = f.filter((x) => x[1] === 2).length, pe = f.filter((x) => x[1] === 1).length;
            const uni = f.length === 1 ? f[0] : null;
            const txt = !f.length || no === f.length ? "no llega" : uni ? [uni[0] && uni[0].replace(/[.:]/g, "").replace(/,/g, ", "), SOLO[uni[1]], datos.tiempos[uni[2]], uni[6]].filter(Boolean).join(", ") : [`llega a ${cuantos(f.length - no)}`, pe && `${pe} de solo punto de encuentro`, no && `no llega a ${no}`].filter(Boolean).join(", ");
            return <div key={t}><b>{t}:</b> {txt}</div>;
          })}
          {!!sel.agencias?.length && <div><b>Agencias para retirar:</b> {sel.agencias.length}</div>}
        </div>
      )}
      <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", maxHeight: 460, overflowY: "auto", padding: 4 }}>
        {lista.slice(0, 400).map((l) => { const e = estado(l); return <button key={`${l.nombre}${l.deps[0]}`} className="baldosa" style={{ background: COL[e.color], outline: sel === l ? "2px solid white" : "none" }} onClick={() => setSel(l)}>{l.nombre}<b>{e.texto}</b></button>; })}
      </div>
      {lista.length > 400 && <p className="nota">Se muestran los primeros 400. Use el buscador para ver los demás.</p>}
      {!lista.length && <p>No hay resultados con ese nombre en la base.</p>}
    </div>
  );
}
