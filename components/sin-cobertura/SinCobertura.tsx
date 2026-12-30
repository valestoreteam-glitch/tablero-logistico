"use client";

import { useMemo, useState } from "react";
import { Bandera } from "@/components/Bandera";
import { limpio } from "@/lib/leer-direccion";
import { aExcluir, GRUPOS, PAISES_SIN, paraPegar, type Grupo } from "@/lib/sin-cobertura";
import "./sin-cobertura.css";

const num = (v: number) => v.toLocaleString("es-CO");
const NADA = { excluir: "", solo: "", nada: "Nada que excluir", pendiente: "Sin datos" };

/** Listado para marketing: dónde no pautar porque no hay contra entrega. */
export function SinCobertura() {
  const [nombre, setNombre] = useState("Colombia");
  const [grupo, setGrupo] = useState<Grupo | "todos">("todos");
  const [unmerco, setUnmerco] = useState(false);
  const [busca, setBusca] = useState("");
  const [aviso, setAviso] = useState("");
  const p = PAISES_SIN.find((x) => x.nombre === nombre)!;
  const base = useMemo(() => aExcluir(p, unmerco), [p, unmerco]);
  const lista = useMemo(() => base.filter((f) => (grupo === "todos" || f.grupo === grupo) && limpio(`${f.lugar} ${f.division}`).includes(limpio(busca))), [base, grupo, busca]);
  const grupos = GRUPOS.filter((g) => p.filas.some((f) => f.grupo === g.k));
  const divisiones = [...new Set(lista.map((f) => f.division))];
  const listos = lista.filter((f) => f.claro);
  const sanAndres = p.filas.find((f) => f.grupo === "unmerco");

  const elegir = (n: string) => { setNombre(n); setGrupo("todos"); setBusca(""); setAviso(""); };
  const copiar = async (texto: string, cuantos: number, extra = "") => {
    try {
      await navigator.clipboard.writeText(texto);
      setAviso(`Se copiaron ${num(cuantos)} lugares.${extra}`);
    } catch {
      setAviso("El navegador no dejó copiar. Use «Descargar para Excel».");
    }
  };
  const descargar = () => {
    const celda = (s: string) => `"${s.replaceAll('"', '""')}"`;
    const filas = [["País", "Departamento o provincia", "Lugar", "Motivo", "Detalle", "Cuidado"], ...lista.map((f) => [p.nombre, f.division, f.lugar, GRUPOS.find((g) => g.k === f.grupo)!.n, f.detalle, f.ojo])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`\ufeff${filas.map((f) => f.map(celda).join(";")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
    a.download = `excluir-de-publicidad-${limpio(p.nombre).replaceAll(" ", "-")}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <main className="tablero sc">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · PARA MARKETING Y LOGÍSTICA</div>
          <h1>Ciudades sin cobertura</h1>
          <p className="ayuda">Dónde no gastar en publicidad, porque el pedido no se puede entregar contra entrega.</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>

      <nav className="sc-paises" aria-label="País">
        {PAISES_SIN.map((x) => (
          <button key={x.nombre} type="button" className={x.nombre === nombre ? "activo" : ""} aria-pressed={x.nombre === nombre} onClick={() => elegir(x.nombre)}>
            <Bandera pais={x.nombre} alto="26px" />
            <b>{x.nombre}</b>
            <span>{NADA[x.modo] || `${num(x.filas.length)} por excluir`}</span>
          </button>
        ))}
      </nav>

      <section className="panel" style={{ marginTop: 12 }}>
        <h2><Bandera pais={p.nombre} /> {p.nombre}</h2>
        {p.nota && <p className="sc-nota">{p.nota}</p>}

        {sanAndres && (
          <div className="sc-unmerco">
            <div role="group" aria-label="¿Va a vender productos de Unmerco?">
              <b>¿Va a vender productos de Unmerco?</b>
              <button type="button" className={`chip ${unmerco ? "" : "activo"}`} aria-pressed={!unmerco} onClick={() => { setUnmerco(false); setAviso(""); }}>No</button>
              <button type="button" className={`chip ${unmerco ? "activo" : ""}`} aria-pressed={unmerco} onClick={() => { setUnmerco(true); if (grupo === "unmerco") setGrupo("todos"); setAviso(""); }}>Sí</button>
            </div>
            <p><b>San Andrés:</b> si no vende productos de Unmerco, exclúyala de su publicidad. Si va a vender productos de Unmerco, inclúyala. Providencia se excluye siempre.</p>
            <p className="nota">Por Effi, Servientrega también llega a San Andrés con contra entrega: tarda 6 días y reparte martes y jueves.{unmerco && ` Con «Sí», salen de la lista los ${p.filas.length - base.length} lugares que cubre una bodega de Unmerco: ${p.filas.filter((f) => f.bodega).map((f) => f.lugar).join(", ")}.`}</p>
          </div>
        )}

        {p.solo.length > 0 && (
          <div className="sc-solo">
            <h3>Paute solo aquí: {p.solo.length} lugares con contra entrega</h3>
            <p>{p.solo.map((s) => s.lugar + (s.con.includes("en prueba") ? " (en prueba)" : "")).join(", ")}.</p>
            <button type="button" className="boton" onClick={() => copiar(paraPegar(p.solo, p.nombre), p.solo.length)}>Copiar dónde sí pautar</button>
          </div>
        )}

        {p.filas.length > 0 && (
          <>
            <div className="sc-motivos">
              {grupos.map((g) => {
                const v = base.filter((f) => f.grupo === g.k).length;
                return (
                  <button key={g.k} type="button" disabled={!v} className={grupo === g.k ? "activo" : ""} aria-pressed={grupo === g.k} style={{ borderColor: g.color }} onClick={() => { setGrupo(grupo === g.k ? "todos" : g.k); setAviso(""); }}>
                    <strong style={{ color: g.color }}>{num(v)}</strong>
                    <b>{g.n}</b>
                    <span>{g.que}</span>
                  </button>
                );
              })}
            </div>
            <div className="fila-controles" style={{ alignItems: "center" }}>
              <input className="sc-busca" aria-label="Buscar lugar o departamento" placeholder="Buscar lugar o departamento" value={busca} onChange={(e) => { setBusca(e.target.value); setAviso(""); }} />
              <button type="button" className="boton sc-principal" disabled={!listos.length} onClick={() => copiar(paraPegar(listos, p.nombre), listos.length, listos.length < lista.length ? ` Quedaron por fuera ${lista.length - listos.length} sin departamento claro.` : "")}>Copiar lista para excluir</button>
              <button type="button" className="boton" disabled={!lista.length} onClick={descargar}>Descargar para Excel</button>
              {grupo !== "todos" && <button type="button" className="chip" onClick={() => setGrupo("todos")}>Ver todos los motivos</button>}
            </div>
            <p className="sc-aviso" role="status">{aviso || `Se ven ${num(lista.length)} de ${num(base.length)} lugares.`}</p>
            {listos.length > 250 && <p className="sc-nota">Meta documenta un máximo de 250 ciudades por conjunto de anuncios; cuente con ese tope al excluir. Empiece por «No llega» y «Sin contra entrega», y complete con «Prepago».</p>}
            <div className="sc-lista">
              {divisiones.map((d) => {
                const v = lista.filter((f) => f.division === d);
                return (
                  <section key={d || "sin"}>
                    <h3>{d || "Sin departamento en la base"} <small>{v.length}</small></h3>
                    <ul>
                      {v.map((f) => {
                        const g = GRUPOS.find((x) => x.k === f.grupo)!;
                        return (
                          <li key={f.lugar + f.grupo} style={{ borderLeftColor: g.color }}>
                            <div><b>{f.lugar}</b> <em style={{ color: g.color }}>{g.corto}</em></div>
                            <span>{f.detalle}.</span>
                            {f.bodega && f.grupo !== "unmerco" && <span className="sc-bodega">Bodega de Unmerco: si vende sus productos, inclúyalo.</span>}
                            {f.ojo && <span className="sc-ojo">{f.ojo}.</span>}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
              {!lista.length && <p>No hay un lugar con ese nombre en la lista.</p>}
            </div>
          </>
        )}
        {p.fuente && <p className="nota">Fuente: {p.fuente}. {p.total ? `Se revisaron ${num(p.total)} lugares.` : ""}</p>}
      </section>
    </main>
  );
}
