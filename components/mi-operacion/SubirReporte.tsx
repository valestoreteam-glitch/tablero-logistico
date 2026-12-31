"use client";

import { useRef, useState } from "react";
import { claveDe, type Registros } from "@/lib/mi-operacion";
import { abrirReporte, filaEncabezado, plataformaDe, reconocer, resumir, type Columnas, type Resumen, type Tabla, type Total } from "@/lib/leer-reporte";
import { PLATAFORMA, plataformasDe } from "@/lib/plataformas-pais";
import { nombreMes } from "@/lib/resumen-mes";

export type Cambio = { pais: string; mes: string; total: Total };

const AYUDA: Record<string, string> = {
  effi: "El Excel «Reporte de Guías de transporte».",
  dropi: "En sus órdenes: Más acciones, Órdenes y luego Ver reportes.",
};
const n = (x: number) => x.toLocaleString("es-CO");
const dia = (d: string) => d.split("-").reverse().join("/");

type Paso =
  | { tipo: "nada" | "leyendo" }
  | { tipo: "error"; texto: string }
  | { tipo: "columnas"; tabla: Tabla; fila: number; col: Columnas }
  | { tipo: "revisar"; r: Resumen }
  | { tipo: "listo"; meses: number };

/** Sube el reporte de una plataforma, muestra lo que encontró y lo carga cuando la persona lo confirma. */
export function SubirReporte({ plataforma, pais, registros, onAplicar }: { plataforma: string; pais: string; registros: Registros; onAplicar: (c: Cambio[]) => void }) {
  const [paso, setPaso] = useState<Paso>({ tipo: "nada" });
  const [encima, setEncima] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const { nombre } = PLATAFORMA[plataforma];

  const revisar = (t: Tabla, fila: number, col: Columnas) => {
    const r = resumir(t, fila, col, plataforma);
    if (!r.guias) setPaso({ tipo: "error", texto: r.sinFecha ? "Encontré guías, pero no pude leer sus fechas. Descargue el reporte otra vez, sin cambiarlo." : "El reporte no tiene guías despachadas." });
    else setPaso({ tipo: "revisar", r });
  };

  const leer = async (f: File | undefined) => {
    if (!f) return;
    setPaso({ tipo: "leyendo" });
    try {
      const tablas = (await abrirReporte(f)).filter((t) => t.filas.length > 1);
      if (!tablas.length) throw new Error("El archivo está vacío.");
      for (const t of tablas) {
        const c = reconocer(t, plataforma);
        if (!c) continue;
        const es = plataformaDe(t, f.name);
        if (es && es !== plataforma) throw new Error(`Este reporte es de ${PLATAFORMA[es].nombre}. Súbalo en la casilla de ${PLATAFORMA[es].nombre}.`);
        return revisar(t, c.fila, c.col);
      }
      const t = tablas.reduce((a, b) => (b.filas.length > a.filas.length ? b : a));
      setPaso({ tipo: "columnas", tabla: t, fila: filaEncabezado(t), col: { estado: -1, fecha: -1, guia: -1, pais: -1 } });
    } catch (e) {
      setPaso({ tipo: "error", texto: e instanceof Error && e.message ? e.message : "No se pudo leer el archivo." });
    } finally {
      if (entrada.current) entrada.current.value = "";
    }
  };

  // El país lo dice el reporte. Si no lo trae, es el que está elegido en la página.
  const cambios: Cambio[] = paso.tipo === "revisar"
    ? Object.entries(paso.r.porPais).flatMap(([p, meses]) => Object.entries(meses).map(([mes, total]) => ({ pais: p || pais, mes, total })))
      .filter((c) => plataformasDe(c.pais).includes(plataforma)).sort((a, b) => a.mes.localeCompare(b.mes))
    : [];

  return (
    <div className="mo-subir">
      <div
        className={encima ? "mo-soltar mo-encima" : "mo-soltar"}
        onDragOver={(e) => { e.preventDefault(); setEncima(true); }}
        onDragLeave={() => setEncima(false)}
        onDrop={(e) => { e.preventDefault(); setEncima(false); void leer(e.dataTransfer.files[0]); }}
      >
        <button type="button" disabled={paso.tipo === "leyendo"} onClick={() => entrada.current?.click()}>
          {paso.tipo === "leyendo" ? "Leyendo el reporte…" : `Subir el reporte de ${nombre}`}
        </button>
        <small>{AYUDA[plataforma] ?? "El Excel o CSV con todas las guías del mes."}</small>
        <input ref={entrada} id={`reporte-${plataforma}`} aria-label={`Reporte de ${nombre}`} type="file" accept=".xlsx,.xls,.csv,.txt,.xlsm" hidden onChange={(e) => void leer(e.target.files?.[0])} />
      </div>

      {paso.tipo === "error" && <p role="alert">{paso.texto}</p>}
      {paso.tipo === "listo" && <p role="status" className="mo-ok">{paso.meses > 1 ? `Listo: se cargaron ${paso.meses} meses.` : "Listo: se cargó el mes."} Para actualizarlo, suba el reporte otra vez.</p>}

      {paso.tipo === "columnas" && (
        <div className="mo-revisar">
          <b>No reconocí las columnas de este reporte. Dígame cuáles son:</b>
          {([["estado", "Estado de la guía"], ["fecha", "Fecha en que se creó"], ["guia", "Número de guía (opcional)"]] as const).map(([k, t]) => (
            <label key={k} htmlFor={`${plataforma}-col-${k}`}>{t}
              <select id={`${plataforma}-col-${k}`} value={paso.col[k]} onChange={(e) => setPaso({ ...paso, col: { ...paso.col, [k]: Number(e.target.value) } })}>
                <option value={-1}>Elegir…</option>
                {paso.tabla.filas[paso.fila].map((h, i) => (String(h).trim() ? <option key={i} value={i}>{String(h)}</option> : null))}
              </select>
            </label>
          ))}
          <button type="button" disabled={paso.col.estado < 0 || paso.col.fecha < 0} onClick={() => revisar(paso.tabla, paso.fila, paso.col)}>Continuar</button>
        </div>
      )}

      {paso.tipo === "revisar" && (
        <div className="mo-revisar">
          <b>Esto encontré, del {dia(paso.r.desde)} al {dia(paso.r.hasta)}:</b>
          {cambios.map((c) => {
            const antes = registros[claveDe(c.mes, c.pais, plataforma)];
            return (
              <p key={c.pais + c.mes}>
                <strong>{nombreMes(c.mes)}{c.pais !== pais ? ` · ${c.pais}` : ""}</strong>
                {n(c.total.despachadas)} despachadas, {n(c.total.entregadas)} entregadas, {n(c.total.devueltas)} devueltas
                {antes?.despachadas != null && <em>Reemplaza las {n(antes.despachadas)} que tenía.</em>}
              </p>
            );
          })}
          {!cambios.length && <p>El reporte es de un país donde {nombre} no está en la lista.</p>}
          {paso.r.anuladas + paso.r.sinDespachar > 0 && <small>No conté {n(paso.r.anuladas + paso.r.sinDespachar)} anuladas o sin despachar.</small>}
          {paso.r.sinFecha > 0 && <small>{n(paso.r.sinFecha)} no tienen fecha y quedaron por fuera.</small>}
          {paso.r.raros.length > 0 && <small>No conozco {paso.r.raros.length > 1 ? "estos estados" : "este estado"} y quedan sin cerrar: {paso.r.raros.slice(0, 5).map(([t, x]) => `${t} (${n(x)})`).join(", ")}.</small>}
          <small>Si al reporte le faltan días del mes, descárguelo completo: el mes se reemplaza entero.</small>
          <div>
            <button type="button" disabled={!cambios.length} onClick={() => { onAplicar(cambios); setPaso({ tipo: "listo", meses: cambios.length }); }}>Cargar estos datos</button>
            <button type="button" onClick={() => setPaso({ tipo: "nada" })}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
}
