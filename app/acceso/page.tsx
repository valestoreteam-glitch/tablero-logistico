"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function Formulario() {
  const params = useSearchParams();
  const falta = params.get("falta") === "1";
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [espera, setEspera] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setEspera(true);
    setError("");
    const res = await fetch("/api/acceso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clave }),
    });
    setEspera(false);
    if (res.ok) {
      window.location.href = ((await res.json()) as { destino?: string }).destino ?? "/";
      return;
    }
    setError(res.status === 503 ? "Falta configurar el acceso en el servidor." : res.status === 401 ? "Clave incorrecta." : "No se pudo revisar la clave. Intente de nuevo.");
  }

  return (
    <main className="acceso">
      <form className="panel" onSubmit={entrar}>
        <div className="ojo">VALESTORETEAM</div>
        <h1>Acceso al tablero</h1>
        <p>Escriba su clave personal o la clave del equipo.</p>
        {falta && <p>Falta configurar el acceso en el servidor.</p>}
        <input className="buscador" type="password" autoComplete="current-password" value={clave} onChange={(ev) => setClave(ev.target.value)} aria-label="Clave" disabled={falta} />
        <button className="boton" type="submit" disabled={espera || falta}>{espera ? "Revisando…" : "Entrar"}</button>
        {error && <p>{error}</p>}
      </form>
    </main>
  );
}

export default function PaginaAcceso() {
  return (
    <Suspense fallback={<main className="acceso"><p>Cargando…</p></main>}>
      <Formulario />
    </Suspense>
  );
}
