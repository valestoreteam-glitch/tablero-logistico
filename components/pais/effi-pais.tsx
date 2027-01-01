import type { CSSProperties } from "react";
import { Bandera } from "@/components/Bandera";
import { EFFI_PAIS, FECHA_EFFI, type TransportadoraEffi } from "@/lib/effi-datos";

function Logo({ x }: { x: TransportadoraEffi }) {
  return (
    <div className="te-logo" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {x.logo ? <img src={`/transportadoras/${x.logo}.webp`} alt="" /> : <b>{x.nombre}</b>}
    </div>
  );
}

function Cifra({ valor, nombre, nota }: { valor?: string; nombre: string; nota?: string }) {
  return (
    <div className="te-cifra">
      <dt>{nombre}{nota && <small>{nota}</small>}</dt>
      <dd className={valor ? undefined : "te-sin"}>{valor ?? "Sin dato"}</dd>
    </div>
  );
}

/** Tarjetas de desempeño por transportadora, con todos los clientes de Effi. No se muestra si Effi no trabaja en el país. */
export function EffiPais({ pais }: { pais: string }) {
  const v = EFFI_PAIS[pais];
  if (!v) return null;
  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2><Bandera pais={pais} /> Desempeño por transportadora en {pais}</h2>
      <p className="te-plataforma">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span>Datos de Effi</span><img src="/transportadoras/plataforma-effi.webp" alt="" width={372} height={56} />
      </p>
      <p className="ayuda">Cifras que publica Effi, con los envíos de todos sus clientes. Incluyen envíos sin contra entrega: sirven para comparar transportadoras, no como la devolución que va a tener su tienda.</p>
      <div className="te-rejilla">
        {v.map((x) => (
          <article key={x.nombre} className="te-tarjeta" style={{ "--c": x.color } as CSSProperties}>
            <Logo x={x} />
            <h3>{x.nombre}</h3>
            <dl>
              <Cifra valor={x.devueltos} nombre="Porcentaje de devoluciones" />
              <Cifra valor={x.cumplimiento} nombre="Cumplimiento de servicio" nota="Entregas a tiempo" />
              <Cifra valor={x.novedades?.plazo} nombre="Gestión de novedades" nota={x.novedades?.desde ?? "Effi no publica el plazo"} />
            </dl>
            <ul>{x.lineas.map((l) => <li key={l}>{l}</li>)}</ul>
            <p className="te-fuente">{x.devueltos ? `Fuente: Effi, ${FECHA_EFFI}` : "Effi todavía no publica sus cifras"}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
