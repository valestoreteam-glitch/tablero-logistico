import { Bandera } from "@/components/Bandera";
import { DireccionChile } from "@/components/chile/direccion-chile";
import { NovedadesChile } from "@/components/chile/novedades-chile";
import { SemaforoChile } from "@/components/chile/semaforo-chile";
import { COMUNAS_CL, CONDICIONES_CL, TRANSPORTADORAS_CL } from "@/lib/chile";

/** Página de Chile (Dropi). Cada país va en su propia página, independiente de los demás. */
export function Chile() {
  return (
    <main className="tablero">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · DROPI</div>
          <h1><Bandera pais="Chile" /> Chile</h1>
          <p className="ayuda">{COMUNAS_CL.length} comunas con {TRANSPORTADORAS_CL.join(", ")}. Moneda: pesos chilenos (CLP).</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>
      <div style={{ marginTop: 12 }}><DireccionChile /></div>
      <NovedadesChile />
      <SemaforoChile />
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Condiciones de cada transportadora</h2>
        <div className="rejilla" style={{ marginTop: 10 }}>
          {TRANSPORTADORAS_CL.map((t) => (
            <div key={t} className="caja" style={{ cursor: "default" }}>
              <div style={{ fontWeight: 800, fontSize: 17 }}>{t}</div>
              <ul style={{ paddingLeft: 18, margin: "8px 0 0", display: "grid", gap: 4, fontSize: 13 }}>{CONDICIONES_CL[t].map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
