import type { ReactNode } from "react";
import { ANTES_DE_VENDER, APELAR, FLETE_TOTAL, NOVEDADES_APOYO, PROHIBIDOS, REGLAS_DESCUENTO, type Fila, type Propuesta, type PropuestaPais, type Tabla, type Transporta } from "@/lib/propuestas";

export function Cuadro({ t }: { t: Tabla }) {
  return (
    <>
      <div className="prop-tabla"><table>
        <thead><tr>{t.columnas.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
        <tbody>{t.filas.map((f) => <tr key={f[0]}>{f.map((v, i) => (i ? <td key={i}>{v || "—"}</td> : <th key={i} scope="row">{v}</th>))}</tr>)}</tbody>
      </table></div>
      {t.nota && <p className="nota">{t.nota}</p>}
    </>
  );
}

export function Filas({ filas }: { filas: Fila[] }) {
  return <dl className="prop-filas">{filas.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>;
}

export const Puntos = ({ puntos }: { puntos: string[] }) => <ul className="prop-puntos">{puntos.map((x) => <li key={x}>{x}</li>)}</ul>;

export function Tarjeta({ t }: { t: Transporta }) {
  return (
    <section className="prop-transporta">
      <div className="prop-cabeza">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {t.logo && <img src={t.logo} alt="" width={52} height={52} />}
        <div><h3>{t.nombre}</h3><p>{t.servicio}.</p></div>
      </div>
      <h4>Flete</h4>
      <Cuadro t={t.flete} />
      <Filas filas={t.filas} />
      {t.recaudo && <><h4>Comisión de recaudo</h4><Cuadro t={t.recaudo} /></>}
      {t.paga && <><h4>Cuánto reconocen si algo le pasa al paquete</h4><Puntos puntos={t.paga} /></>}
      <h4>Peso y medidas</h4>
      <Puntos puntos={t.peso} />
    </section>
  );
}

export type Seccion = { id: string; titulo: string; cuerpo: ReactNode };

/** Todo lo de la propuesta menos las transportadoras: así la página y el PDF dicen lo mismo. */
export function secciones(p: PropuestaPais, x: Propuesta): Seccion[] {
  const s: Seccion[] = [];
  if (x.descuentos) s.push({ id: "descuentos", titulo: "Descuentos por volumen", cuerpo: <><Cuadro t={{ columnas: ["Guías al mes", "Descuento en el flete"], filas: x.descuentos.filas }} />{x.descuentos.redondeo && <p className="nota">El flete con descuento se redondea {x.descuentos.redondeo}.</p>}<Puntos puntos={REGLAS_DESCUENTO} /></> });
  if (x.bodega) s.push({ id: "bodega", titulo: "Bodega", cuerpo: <><p>Solo si despacha desde la bodega de {x.plataforma}. Al alistamiento también le aplica el descuento por volumen.</p><Filas filas={x.bodega} /></> });
  s.push({ id: "pagos", titulo: "Pagos y retiros", cuerpo: <Filas filas={x.pagos} /> });
  s.push({ id: "prohibidos", titulo: "Qué no se puede enviar", cuerpo: <>
    <Puntos puntos={PROHIBIDOS} />
    {p.prohibidoExtra && x.id === "effi" && <><h4>Reglas propias de las transportadoras</h4><p>{p.prohibidoExtra.texto}</p><p className="prop-enlaces">{p.prohibidoExtra.enlaces.map(([t, u]) => <a key={u} href={u} target="_blank" rel="noreferrer">{t}</a>)}</p></>}
    <h4>Antes de vender un producto</h4><Puntos puntos={ANTES_DE_VENDER} />
  </> });
  if (x.id === "effi") s.push({ id: "apelar", titulo: "Si le niegan un reclamo", cuerpo: <>
    <p>{APELAR.que}</p>
    <p><b>{p.pais === "Colombia" ? APELAR.plazoCo : APELAR.plazoOtros}</b></p>
    <ol className="prop-puntos">{APELAR.pasos.map((t) => <li key={t}>{t}</li>)}</ol>
    <h4>Mensaje para apelar</h4><p className="prop-carta">{APELAR.carta}</p>
    <h4>Cuando hay una novedad</h4><p>{NOVEDADES_APOYO}</p>
  </> });
  return s;
}

export const Partes = () => <><h4>Qué compone el costo de una guía</h4><Filas filas={FLETE_TOTAL} /></>;
