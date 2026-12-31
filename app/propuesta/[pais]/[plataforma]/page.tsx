import { notFound } from "next/navigation";
import { Bandera } from "@/components/Bandera";
import { Imprimir } from "@/components/propuesta/Imprimir";
import { Logo } from "@/components/propuesta/Logo";
import { Filas, Partes, Tarjeta, secciones } from "@/components/propuesta/secciones";
import { PROPUESTAS } from "@/lib/propuestas";

type Ruta = { params: Promise<{ pais: string; plataforma: string }> };

const buscar = async ({ params }: Ruta) => {
  const { pais, plataforma } = await params;
  const p = Object.hasOwn(PROPUESTAS, pais) ? PROPUESTAS[pais] : undefined;
  const x = p?.propuestas.find((y) => y.id === plataforma);
  return p && x ? { p, x } : null;
};

export async function generateMetadata(r: Ruta) {
  const v = await buscar(r);
  return { title: v ? `Propuesta logística ${v.p.pais} con ${v.x.plataforma}` : "Propuesta logística" };
}

/** La propuesta completa en hoja blanca, para leerla o guardarla en PDF. */
export default async function Page(r: Ruta) {
  const v = await buscar(r);
  if (!v) notFound();
  const { p, x } = v;
  return (
    <main className="prop hoja">
      <Imprimir />
      <header>
        <div><div className="hoja-marca">VALESTORETEAM</div><h1>Propuesta logística<br />{p.pais}</h1>
          <div className="hoja-con">
            Trabajando con
            <Logo src={x.logo} /> <b>{x.plataforma}</b>
          </div>
        </div>
        <Bandera pais={p.pais} alto="84px" />
      </header>
      <h2>Lo más importante</h2>
      <Filas filas={x.resumen} />
      {x.impuestos && <p className="nota">{x.impuestos}</p>}
      <Partes />
      <h2>Fletes por transportadora</h2>
      {x.transportadoras.map((t) => <Tarjeta key={t.nombre} t={t} />)}
      {secciones(p, x).map((s) => <section key={s.id}><h2>{s.titulo}</h2>{s.cuerpo}</section>)}
      <footer>Preparado por VALESTORETEAM. Valores en {p.moneda}. Fuente: {x.fuente}. {x.id === "effi" ? "No es un documento oficial de Effi. " : ""}Las tarifas pueden cambiar: confírmelas antes de cerrar un negocio grande.</footer>
    </main>
  );
}
