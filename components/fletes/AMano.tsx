"use client";

import { useState } from "react";
import { leerNumero, mesAMano, type AMano as Fila, type Grupo } from "@/lib/fletes";
import { MESES, nombreMes, plata } from "@/components/fletes/formato";

const VACIO = { e: "", fe: "", d: "", fd: "" };
const CAMPOS = [["e", "Pedidos entregados"], ["fe", "Total de fletes de los entregados"], ["d", "Pedidos devueltos"], ["fd", "Total de fletes de los devueltos"]] as const;

/** Totales de un mes escritos por la persona. Se guardan solo en su navegador. */
export function AMano({ g, filas, guardar, abierto }: { g: Grupo; filas: Record<string, Fila>; guardar: (mes: string, f: Fila | null) => boolean; abierto: boolean }) {
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" }).slice(0, 7), anoHoy = Number(hoy.slice(0, 4));
  const [ver, setVer] = useState(abierto);
  const [mes, setMes] = useState(hoy);
  const [texto, setTexto] = useState(VACIO);
  const [aviso, setAviso] = useState<{ mal: boolean; t: string } | null>(null);
  const n = { e: leerNumero(texto.e), fe: leerNumero(texto.fe), d: leerNumero(texto.d), fd: leerNumero(texto.fd) };
  const error = CAMPOS.some(([k]) => Number.isNaN(n[k])) ? "Escriba solo números."
    : mes > hoy ? "Ese mes todavía no ha llegado."
    : !n.e || !n.fe ? "Escriba cuántos pedidos entregó y el total de sus fletes."
    : !Number.isInteger(n.e) || !Number.isInteger(n.d) ? "La cantidad de pedidos va sin decimales."
    : n.fd > 0 && !n.d ? "Escriba cuántos pedidos le devolvieron."
    : null;
  const previo = error ? null : mesAMano(n);
  const cuenta = previo && `Flete promedio de un entregado: ${plata(previo.entregados.promedio!, g.moneda)}. ${previo.porVenta == null ? "Falta el flete de los devueltos para saber cuánto paga por cada venta que sí cobra." : `Por cada venta que sí cobra: ${plata(previo.porVenta, g.moneda)}.`}`;
  const meses = Object.keys(filas).sort().reverse();
  return (
    <details className="panel fl-sep fl-mano" open={ver} onToggle={(ev) => setVer(ev.currentTarget.open)}>
      <summary>Escribir mis propios datos</summary>
      <p className="nota">Escriba los totales de un mes. Montos en {g.moneda === "COP" ? "pesos colombianos" : g.moneda || "su moneda"}. Se guardan solo en este navegador. Si el mes ya tenía pedidos guardados, vale lo que usted escriba; al borrarlo, vuelven los pedidos.</p>
      <form onSubmit={(ev) => {
        ev.preventDefault();
        if (error) return setAviso({ mal: true, t: error });
        if (!guardar(mes, n)) return setAviso({ mal: true, t: "Este navegador no deja guardar datos. Revise si está en una ventana privada." });
        setTexto(VACIO); setAviso({ mal: false, t: `Guardado: ${nombreMes(mes)}.` });
      }}>
        <div className="fl-campos">
          <label>Mes<select value={mes.slice(5)} onChange={(ev) => setMes(`${mes.slice(0, 4)}-${ev.target.value}`)}>{MESES.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>)}</select></label>
          <label>Año<select value={mes.slice(0, 4)} onChange={(ev) => setMes(`${ev.target.value}${mes.slice(4)}`)}>{[0, 1, 2, 3].map((i) => <option key={i}>{anoHoy - i}</option>)}</select></label>
          {CAMPOS.map(([k, nombre]) => <label key={k}>{nombre}<input name={k} inputMode="decimal" autoComplete="off" value={texto[k]} onChange={(ev) => { setTexto({ ...texto, [k]: ev.target.value }); setAviso(null); }} /></label>)}
        </div>
        {cuenta && <p>{cuenta}</p>}
        <button className="boton" type="submit">Guardar este mes</button>
        {aviso && <p role="status" className={aviso.mal ? "fl-sube" : "fl-baja"}>{aviso.t}</p>}
      </form>
      {meses.length > 0 && (
        <ul className="fl-escritos">
          {meses.map((m) => (
            <li key={m}>
              <span><b>{nombreMes(m)}</b>: {filas[m].e.toLocaleString("es-CO")} entregados, {filas[m].d.toLocaleString("es-CO")} devueltos</span>
              <button type="button" className="chip" onClick={() => { const f = filas[m], t = (x: number) => (x ? String(x).replace(".", ",") : ""); setMes(m); setTexto({ e: t(f.e), fe: t(f.fe), d: t(f.d), fd: t(f.fd) }); setAviso(null); }}>Corregir</button>
              <button type="button" className="chip" onClick={() => { guardar(m, null); setAviso({ mal: false, t: `Borrado: ${nombreMes(m)}.` }); }}>Borrar</button>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
