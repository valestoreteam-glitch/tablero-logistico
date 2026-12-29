"use client";

import { useEffect, useRef, useState } from "react";
import { CLAVE_CALCULADORA, leerGuardado, leerRespaldo, textoRespaldo, unir, type Estado } from "@/lib/respaldo-calculadora";
import "./calculadora.css";

const mensaje = (e: unknown) => (e instanceof Error ? e.message : "No se pudo completar.");

export function Calculadora() {
  const [visible, setVisible] = useState(true);
  const [pendiente, setPendiente] = useState<Estado | null>(null);
  const [aviso, setAviso] = useState("");
  const dialogo = useRef<HTMLDialogElement>(null);
  const [texto, setTexto] = useState("");

  // La calculadora vuelve a guardar lo que tiene en memoria: se retira de la página antes de escribir y se abre de nuevo después.
  useEffect(() => {
    if (visible || !pendiente) return;
    try {
      const r = unir(leerGuardado(), pendiente);
      localStorage.setItem(CLAVE_CALCULADORA, JSON.stringify(r.estado));
      setAviso(
        `Productos agregados: ${r.agregados}. Ya estaban: ${r.repetidos}. No se borró nada.` +
          (r.costosConservados.length ? ` Se dejaron los costos que ya tenía guardados aquí para: ${r.costosConservados.join(", ")}.` : ""),
      );
    } catch (e) {
      const lleno = e instanceof DOMException && e.name === "QuotaExceededError";
      setAviso(lleno ? "No caben en este navegador (las fotos pesan mucho). Lo que ya tenía quedó igual." : `${mensaje(e)} No se cambió nada.`);
    }
    setPendiente(null);
    setVisible(true);
  }, [visible, pendiente]);

  function traer(contenido: string) {
    try {
      setPendiente(leerRespaldo(contenido));
      setVisible(false);
      setTexto("");
    } catch (e) {
      setAviso(mensaje(e));
    }
    dialogo.current?.close();
  }

  function descargar() {
    try {
      const estado = leerGuardado();
      if (!estado) return setAviso("Todavía no hay productos guardados en este navegador.");
      const url = URL.createObjectURL(new Blob([textoRespaldo(estado)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `respaldo-calculadora-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      setAviso(`Respaldo descargado con ${estado.items.length} productos.`);
    } catch (e) {
      setAviso(mensaje(e));
    }
  }

  return (
    <main className="calc">
      <header className="calc-barra">
        <nav aria-label="Secciones del tablero">
          {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">← Volver a la sala</a>
          <b aria-current="page">Calculadora de rentabilidad</b>
        </nav>
        <div className="calc-botones">
          <button type="button" onClick={() => dialogo.current?.showModal()}>Traer mis productos</button>
          <button type="button" onClick={descargar}>Descargar respaldo</button>
        </div>
      </header>
      {aviso && (
        <p className="calc-aviso" role="status">
          {aviso} <button type="button" onClick={() => setAviso("")}>Cerrar</button>
        </p>
      )}
      {visible ? <iframe className="calc-marco" src="/calculadora-app/index.html" title="Calculadora de rentabilidad" allow="clipboard-write" /> : <p className="calc-marco">Agregando sus productos…</p>}
      <dialog ref={dialogo} className="calc-dialogo" aria-label="Traer mis productos">
        <h2>Traer mis productos</h2>
        <p>Elija el archivo de respaldo de la otra calculadora. Se agregan a los que ya tiene aquí; no se borra ni se reemplaza ninguno.</p>
        <label className="calc-archivo">
          Elegir archivo
          <input
            type="file"
            accept="application/json,.json"
            onChange={async (ev) => {
              const campo = ev.target;
              const archivo = campo.files?.[0];
              if (archivo) traer(await archivo.text());
              campo.value = "";
            }}
          />
        </label>
        <label htmlFor="calc-texto">O pegue aquí el respaldo copiado:</label>
        <textarea id="calc-texto" rows={4} value={texto} onChange={(ev) => setTexto(ev.target.value)} />
        <div className="calc-botones">
          <button type="button" disabled={!texto.trim()} onClick={() => traer(texto)}>Agregar lo pegado</button>
          <button type="button" onClick={() => dialogo.current?.close()}>Cancelar</button>
        </div>
      </dialog>
    </main>
  );
}
