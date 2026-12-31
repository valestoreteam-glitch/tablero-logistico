import { COL } from "@/lib/paises";

/** Lo que todavía no se tiene de esta plataforma y de dónde se saca. */
export function Falta({ con, datos }: { con: string; datos: [string, string][] }) {
  return (
    <div className="panel" style={{ marginTop: 12, borderColor: COL.amarillo }}>
      <h2>Lo que falta de {con}</h2>
      <div className="rejilla" style={{ marginTop: 10 }}>
        {datos.map(([n, v]) => <div key={n} className="caja" style={{ cursor: "default" }}><div style={{ fontWeight: 800 }}>{n}</div><div className="nota" style={{ marginTop: 6 }}><b>Cómo se consigue:</b> {v}</div></div>)}
      </div>
    </div>
  );
}
