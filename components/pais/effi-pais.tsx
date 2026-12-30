import { EFFI_PAIS } from "@/lib/effi-datos";

/** Cómo le va a cada transportadora con todos los clientes de Effi. No se muestra si Effi no publica datos del país. */
export function EffiPais({ pais }: { pais: string }) {
  const v = EFFI_PAIS[pais];
  if (!v) return null;
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>Cómo le va a cada transportadora con Effi</h2>
      <p className="nota">Cartelera de Effi de junio de 2026, con los envíos de todos sus clientes. Incluye envíos sin contra entrega: sirve para comparar transportadoras, no como la devolución que va a tener su tienda.</p>
      <div className="rejilla" style={{ marginTop: 8 }}>
        {v.map((x) => (
          <div key={x.nombre} className="caja" style={{ cursor: "default" }}>
            <div style={{ fontWeight: 800, fontSize: 17 }}>{x.nombre}</div>
            <div><b>{x.devueltos}</b> devueltos</div>
            <div><b>{x.aTiempo}</b> entregas a tiempo</div>
            {x.lineas.map((l) => <div key={l} className="nota">{l}</div>)}
          </div>
        ))}
      </div>
    </div>
  );
}
