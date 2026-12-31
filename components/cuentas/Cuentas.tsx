"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PLATAFORMA } from "@/lib/plataformas-pais";
import "./cuentas.css";

type Fila = { id: string; nombre: string; activa: boolean; creada_en: string; ultimo_ingreso: string | null; cuenta_conexiones: { plataforma: string; pais: string }[] };
type Nueva = { nombre: string; clave: string };
const dia = (d: string) => new Date(d).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

export function Cuentas() {
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [nombre, setNombre] = useState("");
  const [nueva, setNueva] = useState<Nueva | null>(null);
  const [borrar, setBorrar] = useState("");
  const [error, setError] = useState("");
  const [espera, setEspera] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const pedir = async (cuerpo?: Record<string, string>) => {
    setEspera(true); setError("");
    try {
      const r = await fetch("/api/cuentas", cuerpo ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) } : { cache: "no-store" });
      const d = await r.json();
      if (!r.ok) throw new Error(r.status === 502 ? "No se pudo leer la base. Revise que ya se ejecutó supabase/cuentas.sql." : d.error);
      if (d.cuentas) setFilas(d.cuentas);
      return d;
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo. Intente de nuevo."); return null; }
    finally { setEspera(false); }
  };
  useEffect(() => { void pedir(); }, []);

  const conClave = async (cuerpo: Record<string, string>) => {
    const d = await pedir(cuerpo);
    if (!d?.clave) return;
    setNueva(d); setCopiado(false); setNombre("");
    await pedir();
  };
  const mensaje = nueva ? `Hola, ${nueva.nombre}. Entre a ${window.location.origin}/acceso con esta clave: ${nueva.clave}` : "";

  return (
    <main className="cu">
      <Link href="/" prefetch={false}>← Volver al panel central</Link>
      <h1>Cuentas de prueba</h1>
      <p>Cada persona entra con su propia clave y ve solo «Mi operación», con lo suyo. No ve los pedidos de usted ni el resto del tablero.</p>

      <form onSubmit={(e) => { e.preventDefault(); void conClave({ accion: "crear", nombre }); }}>
        <label htmlFor="cu-nombre">Nombre de la persona</label>
        <div><input id="cu-nombre" value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} /><button disabled={espera || !nombre.trim()}>Crear cuenta</button></div>
      </form>
      {error && <p role="alert" className="cu-error">{error}</p>}

      {nueva && (
        <section className="cu-nueva" role="status">
          <b>Clave de {nueva.nombre}</b>
          <code>{nueva.clave}</code>
          <p>Cópiela ahora: por seguridad no se vuelve a mostrar.</p>
          <button type="button" onClick={() => void navigator.clipboard.writeText(mensaje).then(() => setCopiado(true), () => setError("Copie la clave a mano."))}>{copiado ? "Copiado" : "Copiar mensaje para enviarle"}</button>
        </section>
      )}

      {filas?.length === 0 && <p>Todavía no hay cuentas.</p>}
      <ul>
        {filas?.map((f) => (
          <li key={f.id} className={f.activa ? "" : "cu-apagada"}>
            <div>
              <b>{f.nombre}</b>
              <span>{f.activa ? "Activa" : "Sin acceso"} · {f.ultimo_ingreso ? `entró por última vez el ${dia(f.ultimo_ingreso)}` : "todavía no ha entrado"}</span>
              <span>{f.cuenta_conexiones.length ? `Conectó ${f.cuenta_conexiones.map((c) => `${PLATAFORMA[c.plataforma]?.nombre ?? c.plataforma} ${c.pais}`).join(", ")}` : "Sin plataformas conectadas"}</span>
            </div>
            <div>
              {borrar === f.id ? (
                <>
                  <span>¿Borrar la cuenta y sus guías? No se puede deshacer.</span>
                  <button type="button" disabled={espera} className="cu-rojo" onClick={() => void pedir({ accion: "borrar", id: f.id }).then(() => setBorrar(""))}>Sí, borrar</button>
                  <button type="button" onClick={() => setBorrar("")}>No</button>
                </>
              ) : (
                <>
                  <button type="button" disabled={espera} onClick={() => void conClave({ accion: "clave", id: f.id })}>Clave nueva</button>
                  <button type="button" disabled={espera} onClick={() => void pedir({ accion: f.activa ? "quitar" : "devolver", id: f.id })}>{f.activa ? "Quitar acceso" : "Devolver acceso"}</button>
                  <button type="button" onClick={() => setBorrar(f.id)}>Borrar</button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
