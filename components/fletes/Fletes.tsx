"use client";

import { useMemo, useState } from "react";
import "./fletes.css";
import { Bandera } from "@/components/Bandera";
import { useLineaODemo } from "@/lib/demo";
import { agrupar, alza, cambio, cierresDe, cierresDemo, hace1Ano, type Grupo, type Mes } from "@/lib/fletes";
import { plataformaPorId } from "@/lib/plataformas";

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const nombreMes = (m: string) => `${MESES[Number(m.slice(5)) - 1].toLowerCase()} de ${m.slice(0, 4)}`;
const nombrePlat = (p: string) => plataformaPorId(p)?.nombre ?? (p ? p[0].toUpperCase() + p.slice(1) : "Sin plataforma");
const plata = (n: number, moneda: string) => {
  const d = ["US$", "Q", "S/"].includes(moneda) ? 2 : 0;
  return `${n < 0 ? "−" : ""}${moneda === "COP" ? "$" : moneda} ${Math.abs(n).toLocaleString("es-CO", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
};
const pct = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("es-CO", { maximumFractionDigits: 1 })} %`;
const guias = (n: number, que = "") => `${n.toLocaleString("es-CO")} ${n === 1 ? "guía" : "guías"}${que && ` ${que}${n === 1 ? "" : "s"}`}`;

function Celda({ v, n, moneda }: { v: number | null | undefined; n?: number; moneda: string }) {
  return v == null ? <td className="fl-sin">Sin dato</td> : <td>{plata(v, moneda)}{n != null && <small>{guias(n)}</small>}</td>;
}

function Tabla({ titulo, nota, g, ano, valor, cuantas }: { titulo: string; nota: string; g: Grupo; ano: string; valor: (m: Mes) => number | null; cuantas: (m: Mes) => number }) {
  const actual = new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" }).slice(0, 7);
  return (
    <div className="panel">
      <h2>{titulo}</h2>
      <p className="nota">{nota}</p>
      <table className="fl-tabla">
        <thead><tr><th scope="col">Mes</th><th scope="col">{Number(ano) - 1}</th><th scope="col">{ano}</th><th scope="col">Cambio</th></tr></thead>
        <tbody>
          {MESES.map((nombre, i) => {
            const mes = `${ano}-${String(i + 1).padStart(2, "0")}`, a = g.meses.get(hace1Ano(mes)), b = g.meses.get(mes);
            const c = cambio(b && valor(b), a && valor(a));
            return (
              <tr key={mes}>
                <th scope="row">{nombre}{mes === actual && <small>va corriendo</small>}</th>
                <Celda v={a && valor(a)} n={a && cuantas(a)} moneda={g.moneda} />
                <Celda v={b && valor(b)} n={b && cuantas(b)} moneda={g.moneda} />
                <td className={c == null ? "fl-sin" : c > 0 ? "fl-sube" : "fl-baja"}>{c == null ? "—" : pct(c)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Contenido({ g }: { g: Grupo }) {
  const anos = useMemo(() => [...new Set([...g.meses.keys()].map((m) => m.slice(0, 4)))].sort().reverse(), [g]);
  const [elegido, setElegido] = useState<string | null>(null);
  const ano = elegido && anos.includes(elegido) ? elegido : anos[0];
  const con = [...g.meses].filter(([, m]) => m.entregados.promedio != null);
  const ultimo = con.at(-1), a = alza(g), sube = a ? a.hoy - a.antes : 0;
  if (!ultimo) return <div className="panel fl-sep"><h2>Sin fletes guardados</h2><p>Hay {guias(g.cierres, "cerrada")} de {nombrePlat(g.plataforma)} en {g.pais}, pero ninguna entrega trae el flete. Cuando la plataforma lo envíe, aparece aquí.</p></div>;
  const [mes, m] = ultimo;
  return (
    <>
      <p className="nota fl-sep">Fletes guardados desde {nombreMes(con[0][0])} hasta {nombreMes(mes)}. {guias(g.conFlete)} con flete, de {g.cierres.toLocaleString("es-CO")} cerradas.</p>
      <div className="fl-cifras">
        <div className="panel fl-principal">
          <h2>Flete por cada venta que sí cobra</h2>
          <p className="fl-num">{m.porVenta == null ? "Sin dato" : plata(m.porVenta, g.moneda)}</p>
          <p>{nombreMes(mes)}</p>
          {m.fletes == null
            ? <p className="nota">Hay {guias(m.devueltos.n, "devuelta")} sin flete guardado: sin ese dato la cuenta saldría más baja de lo real.</p>
            : <p className="nota">Fletes de entregados y devueltos ({plata(m.fletes, g.moneda)}) ÷ {m.entregados.n} {m.entregados.n === 1 ? "entregado" : "entregados"}.{m.faltan > 0 && ` ${guias(m.faltan)} sin flete: se cuenta con el promedio del mes.`}</p>}
        </div>
        <div className="panel">
          <h2>Flete promedio de un entregado</h2>
          <p className="fl-num">{plata(m.entregados.promedio!, g.moneda)}</p>
          <p>{nombreMes(mes)}</p>
          {a ? <p className={sube > 0 ? "fl-sube" : "fl-baja"}><b>{pct(cambio(a.hoy, a.antes)!)}</b> frente a {nombreMes(a.contra)}</p> : <p className="nota">Todavía no hay otro mes para medir el cambio.</p>}
        </div>
        <div className="panel">
          <h2>Entregar 1.000 pedidos</h2>
          {a ? (
            <>
              <p className={`fl-num ${sube > 0 ? "fl-sube" : "fl-baja"}`}>{plata(Math.abs(sube) * 1000, g.moneda)}</p>
              <p>{sube > 0 ? "más en fletes" : "menos en fletes"} que en {nombreMes(a.contra)}</p>
              <p className="nota">{plata(Math.abs(sube), g.moneda)} por entrega.{!a.anual && ` No hay fletes de ${nombreMes(hace1Ano(a.mes))}, por eso se mide contra el primer mes guardado.`}</p>
            </>
          ) : <p className="fl-sin">Sin dato: hace falta otro mes.</p>}
        </div>
      </div>
      {sube > 0 && (
        <div className="panel fl-aviso fl-sep">
          <p><b>Si mantiene el mismo precio, esos {plata(sube, g.moneda)} por entrega salen de su margen.</b> Vuelva a costear sus productos con el flete de hoy.</p>
          <a className="h-ir" href="/calculadora">Abrir la calculadora</a>
        </div>
      )}
      {anos.length > 1 && <div className="fila-controles" aria-label="Año">{anos.map((y) => <button key={y} className={`chip ${y === ano ? "activo" : ""}`} aria-pressed={y === ano} onClick={() => setElegido(y)}>{y}</button>)}</div>}
      <div className="fl-tablas fl-sep">
        <Tabla titulo="Entregados, mes a mes" nota="Flete promedio de los pedidos entregados." g={g} ano={ano} valor={(x) => x.entregados.promedio} cuantas={(x) => x.entregados.conFlete} />
        <Tabla titulo="Devueltos, mes a mes" nota="Por estos pedidos no se cobra nada. Es el flete de ida guardado; si le cobran aparte el regreso, no está sumado." g={g} ano={ano} valor={(x) => x.devueltos.promedio} cuantas={(x) => x.devueltos.conFlete} />
        <Tabla titulo="Flete por venta cobrada" nota="Fletes de entregados más fletes de devueltos, dividido entre los entregados del mismo mes." g={g} ano={ano} valor={(x) => x.porVenta} cuantas={(x) => x.entregados.n} />
      </div>
    </>
  );
}

export function Fletes() {
  const linea = useLineaODemo();
  const { cierres, sinFecha } = useMemo(() => (linea.demo ? { cierres: cierresDemo(), sinFecha: 0 } : linea.bolsa ? cierresDe(linea.bolsa) : { cierres: [], sinFecha: 0 }), [linea.demo, linea.bolsa]);
  const grupos = useMemo(() => agrupar(cierres), [cierres]);
  const [pais, setPais] = useState<string | null>(null);
  const [clave, setClave] = useState<string | null>(null);
  const paises = [...new Set(grupos.map((g) => g.pais))];
  const delPais = grupos.filter((g) => g.pais === (pais ?? paises[0]));
  const g = delPais.find((x) => x.clave === clave) ?? delPais[0];
  const repite = (x: Grupo) => delPais.filter((y) => y.plataforma === x.plataforma).length > 1;
  return (
    <main className="tablero">
      <header className="marca">
        <div>
          <div className="ojo">VALESTORETEAM · FLETES</div>
          <h1>¿Cuánto subieron sus fletes?</h1>
          <p className="ayuda">Con sus propios pedidos ya cerrados, mes a mes. Escoja el país y su plataforma.</p>
        </div>
        {/* Enlace normal (carga completa) para que el globo de la sala arranque limpio. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="boton" href="/" style={{ textDecoration: "none", alignSelf: "center" }}>Volver a la sala</a>
      </header>
      {linea.demo && <p className="fl-demo">Datos de ejemplo, inventados. No son de su tienda.</p>}
      {g ? (
        <>
          <div className="fila-controles fl-chips" aria-label="País">{paises.map((p) => <button key={p} className={`chip ${p === g.pais ? "activo" : ""}`} aria-pressed={p === g.pais} onClick={() => { setPais(p); setClave(null); }}><Bandera pais={p} /> {p}</button>)}</div>
          <div className="fila-controles" aria-label="Plataforma">{delPais.map((x) => <button key={x.clave} className={`chip ${x.clave === g.clave ? "activo" : ""}`} aria-pressed={x.clave === g.clave} onClick={() => setClave(x.clave)}>{nombrePlat(x.plataforma)}{repite(x) && ` (${x.moneda || "sin moneda"})`}</button>)}</div>
          <Contenido key={g.clave} g={g} />
          {sinFecha > 0 && <p className="nota">Sin fecha de cierre: {guias(sinFecha, "cerrada")}. Por eso no se pueden poner en un mes.</p>}
        </>
      ) : (
        <div className="panel fl-sep" aria-live="polite">
          <h2>{linea.estado === "conectando" ? "Leyendo sus pedidos…" : linea.estado === "sin_conexion" ? "No se pudo leer la base" : "Todavía no hay pedidos cerrados"}</h2>
          {linea.estado === "sin_conexion" && <p>La página lo vuelve a intentar cada 20 segundos.</p>}
          {linea.estado === "en_vivo" && <p>Cuando haya pedidos entregados o devueltos con su flete, aparecen aquí por mes.</p>}
        </div>
      )}
    </main>
  );
}
