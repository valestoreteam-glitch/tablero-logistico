"use client";

import { useState } from "react";
import { conectorDe, type Conexion, type EstadoCuenta } from "@/lib/conectores";
import { PLATAFORMA } from "@/lib/plataformas-pais";

const cuando = (d: string) => new Date(d).toLocaleString("es-CO", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

/** Conecta la plataforma de la persona a su cuenta, con llave o con un enlace de avisos. */
export function ConectarPlataforma({ plataforma, pais, conexion, onCambio }: { plataforma: string; pais: string; conexion?: Conexion; onCambio: (e: EstadoCuenta) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [llave, setLlave] = useState("");
  const [espera, setEspera] = useState(false);
  const [error, setError] = useState("");
  const [copiado, setCopiado] = useState(false);
  const { nombre } = PLATAFORMA[plataforma];
  const c = conectorDe(plataforma, pais);
  if (!c) return <p className="mo-origen">{nombre} todavía no se conecta sola en {pais}. Suba el reporte.</p>;

  const pedir = async (method: "POST" | "DELETE") => {
    setEspera(true); setError("");
    try {
      const r = await fetch("/api/mi-operacion/conexion", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plataforma, pais, llave: llave || undefined }) });
      const d = await r.json();
      if (!r.ok) throw new Error(r.status === 502 ? "No se pudo guardar. Intente de nuevo." : d.error);
      onCambio(d as EstadoCuenta); setLlave(""); setAbierto(false);
    } catch (e) { setError(e instanceof Error && e.message ? e.message : "No se pudo conectar. Intente de nuevo."); }
    finally { setEspera(false); }
  };

  if (conexion) {
    const lista = conexion.revisada && !conexion.error;
    return (
      <div className="mo-subir mo-conexion">
        {conexion.error && <p role="alert">{conexion.error}</p>}
        {lista && <p className="mo-ok">{conexion.tipo === "llave" ? "Conectada. Última lectura" : "Conectada. Último aviso"}: {cuando(conexion.revisada!)}</p>}
        {conexion.tipo === "aviso" && conexion.enlace && (
          <details open={!conexion.revisada}>
            <summary>{conexion.revisada ? "Ver el enlace" : "Falta un paso: pegar el enlace en " + nombre}</summary>
            <small>{c.pasos}</small>
            <input readOnly value={conexion.enlace} aria-label={`Enlace para ${nombre}`} onFocus={(e) => e.target.select()} />
            <button type="button" onClick={() => void navigator.clipboard.writeText(conexion.enlace!).then(() => setCopiado(true), () => setError("Seleccione el enlace y cópielo a mano."))}>{copiado ? "Copiado" : "Copiar enlace"}</button>
            <small>Las guías entran desde que lo pegue. Para los días anteriores del mes, suba el reporte. No comparta este enlace.</small>
          </details>
        )}
        {error && <p role="alert">{error}</p>}
        <button type="button" className="mo-soltar-conexion" disabled={espera} onClick={() => void pedir("DELETE")}>{espera ? "Un momento…" : `Desconectar ${nombre}`}</button>
      </div>
    );
  }

  if (!abierto) return <div className="mo-subir"><button type="button" disabled={espera} onClick={() => (c.tipo === "aviso" ? void pedir("POST") : setAbierto(true))}>{espera ? "Un momento…" : `Conectar ${nombre}`}</button>{error && <p role="alert">{error}</p>}</div>;
  return (
    <form className="mo-subir mo-conexion" onSubmit={(e) => { e.preventDefault(); void pedir("POST"); }}>
      <small>{c.pasos}</small>
      <input type="password" autoComplete="off" value={llave} onChange={(e) => setLlave(e.target.value)} aria-label={`Llave de ${nombre}`} placeholder={`Llave de ${nombre}`} />
      <button type="submit" disabled={espera || !llave.trim()}>{espera ? "Leyendo sus guías…" : "Conectar"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
