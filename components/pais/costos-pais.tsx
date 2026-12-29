/** Costos iguales para todo un país: nombre y valor. */
export function CostosPais({ titulo, costos }: { titulo: string; costos: [string, string][] }) {
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>{titulo}</h2>
      {costos.map(([n, v]) => <div key={n} style={{ marginTop: 4 }}><b>{n}:</b> {v}</div>)}
    </div>
  );
}
