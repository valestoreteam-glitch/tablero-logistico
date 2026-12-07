"use client";

import { useMemo, useState } from "react";
import { useT } from "@/components/tablero/contexto";
import { diasEntre, f1, textoDinero } from "@/lib/formato";
import { armarKpis, estadoKpi, fmtKpi, type Kpi } from "@/lib/kpis";
import { medir } from "@/lib/medir";
import { COL, NOMBRE_EST, PAISES, type Est } from "@/lib/paises";

const IDS = ["despacho", "entrega", "devolucion", "novedad", "resueltas", "dias", "recaudo"] as const;

export function VistaAsesores() {
  const { bolsa, elegirPais } = useT();
  const [elegido, setElegido] = useState("Colombia");
  const fichas = useMemo(() => PAISES.map((p) => fichaDe(p.nombre, bolsa)), [bolsa]);
  const conDato = fichas.filter((f) => f.puestos);
  const sinDato = fichas.filter((f) => !f.puestos);
  const orden = [...conDato].sort((a, b) => (b.entrega ?? -1) - (a.entrega ?? -1));
  const activa = fichas.find((f) => f.pais === elegido) ?? fichas[0];

  return (
    <div className="seccion">
      <h2>Asesores logísticos</h2>
      <p className="ayuda">Cada asesor es el asistente de un país. Los números son los de su país. Quien no tiene filas queda en pendiente de datos.</p>
      <div className="panel">
        <h2>Ranking</h2>
        {orden.length === 0 ? <p>Pendiente de datos para el ranking: ningún país tiene entrega medida.</p> : orden.map((f, i) => (
          <button key={f.pais} className="fila" onClick={() => { setElegido(f.pais); elegirPais(f.pais); }}>
            <span>{i + 1}. {f.bandera} {f.nombre}</span>
            <b>{f.entrega == null ? "pendiente" : `${f1(f.entrega)} % entrega`}</b>
          </button>
        ))}
        {sinDato.length > 0 && <p className="nota">Sin puesto, pendiente de datos: {sinDato.map((f) => f.nombre).join(", ")}.</p>}
      </div>
      <div className="rejilla">
        {fichas.map((f) => (
          <button key={f.pais} className={`caja ${f.semaforo} ${elegido === f.pais ? "activo" : ""}`} onClick={() => { setElegido(f.pais); elegirPais(f.pais); }}>
            <div style={{ fontSize: 28 }}>{f.bandera}</div>
            <div style={{ fontWeight: 800 }}>{f.nombre}</div>
            <div className={f.puestos ? "kpi-valor" : "kpi-valor chico"} style={{ fontSize: 22 }}>{f.puestos ? NOMBRE_EST[f.semaforo] : `Pendiente de datos para ${f.pais}`}</div>
          </button>
        ))}
      </div>
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>{activa.bandera} {activa.nombre}</h2>
        {!activa.puestos ? <p>Pendiente de datos para {activa.pais}.</p> : (
          <div className="rejilla">
            {activa.lineas.map((l) => (
              <div key={l.nombre} className={`caja ${l.estado}`}>
                <b>{l.nombre}</b>
                <div className="kpi-valor" style={{ fontSize: 26, color: COL[l.estado] }}>{l.texto}</div>
                <p className="nota">Meta: {l.meta}</p>
              </div>
            ))}
          </div>
        )}
        <h2 style={{ marginTop: 16 }}>Tendencia</h2>
        {activa.tendencia.length < 2 ? <p>Pendiente de datos de tendencia para {activa.pais}.</p> : (
          <svg className="barras-v" viewBox="0 0 320 120" role="img" aria-label={`Tendencia de guías de ${activa.pais}`}>
            {activa.tendencia.map((d, i) => {
              const max = Math.max(...activa.tendencia.map((x) => x.guias), 1);
              const w = 280 / activa.tendencia.length;
              return <rect key={d.fecha} x={16 + i * w} y={100 - (d.guias / max) * 80} width={Math.max(4, w * 0.6)} height={(d.guias / max) * 80} fill="#38bdf8" rx="2" />;
            })}
          </svg>
        )}
      </div>
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>VALE Marketing</h2>
        <p>Asesor comercial, aparte de los asistentes de país. No entra al ranking ni al bono del equipo logístico.</p>
        <p className="kpi-valor chico">Pendiente de datos</p>
        <p className="nota">La meta oficial de referencia es 20 % o más de conversión de mensajes a ventas. No hay una medición cargada.</p>
      </div>
    </div>
  );
}

function fichaDe(pais: string, bolsa: ReturnType<typeof useT>["bolsa"]) {
  const info = PAISES.find((p) => p.nombre === pais)!;
  const kpis = armarKpis(pais, "Todas", bolsa);
  const medida = bolsa ? medir(bolsa, pais, "Todas") : null;
  const lineas: { nombre: string; texto: string; meta: string; estado: Est }[] = [];
  for (const id of IDS) {
    const k = kpis.find((x) => x.id === id) as Kpi;
    lineas.push({
      nombre: k.nombre,
      texto: k.valor == null ? "Pendiente de datos" : fmtKpi(k, k.valor),
      meta: k.valor == null ? k.metaTxt : `${k.metaTxt}. ${k.fuente}`,
      estado: k.valor == null ? "pendiente" : estadoKpi(k),
    });
  }
  if (bolsa) {
    const tiempos = bolsa.novedades
      .filter((n) => n.pais === pais)
      .map((n) => diasEntre(n.fecha_novedad, n.fecha_cierre))
      .filter((d): d is number => d != null);
    if (tiempos.length) {
      const prom = tiempos.reduce((a, n) => a + n, 0) / tiempos.length;
      lineas.push({
        nombre: "Tiempo de resolución",
        texto: `${f1(prom)} días`,
        meta: "Sin meta oficial de días. Se mide desde la novedad hasta el cierre.",
        estado: "pendiente",
      });
    } else {
      lineas.push({ nombre: "Tiempo de resolución", texto: "Pendiente de datos", meta: "Días desde la novedad hasta el cierre.", estado: "pendiente" });
    }
  }
  if (medida && medida.recaudoPendiente > 0) {
    const dias = medida.recaudoDias;
    lineas.push({
      nombre: "Recaudo pendiente",
      texto: textoDinero(medida.recaudoPendiente, medida.moneda),
      meta: "15 días o menos",
      estado: dias == null ? "pendiente" : dias <= 15 ? "verde" : dias <= 20 ? "amarillo" : "rojo",
    });
  } else {
    lineas.push({ nombre: "Recaudo pendiente", texto: "Pendiente de datos", meta: "15 días o menos", estado: "pendiente" });
  }
  if (medida && medida.hayFlete) {
    lineas.push({
      nombre: "Flete perdido",
      texto: textoDinero(medida.fletePerdido, medida.moneda),
      meta: "El flete de ida de cada devolución, sin recargo.",
      estado: kpis.find((k) => k.id === "devolucion")?.valor == null ? "pendiente" : estadoKpi(kpis.find((k) => k.id === "devolucion") as Kpi),
    });
  } else {
    lineas.push({ nombre: "Flete perdido", texto: "Pendiente de datos", meta: "Flete de ida de cada devolución.", estado: "pendiente" });
  }
  const medidos = lineas.filter((l) => l.estado !== "pendiente");
  const semaforo: Est = medidos.some((l) => l.estado === "rojo") ? "rojo" : medidos.some((l) => l.estado === "amarillo") ? "amarillo" : medidos.length ? "verde" : "pendiente";
  const entrega = kpis.find((k) => k.id === "entrega")?.valor ?? null;
  const tendencia = tendenciaPais(bolsa, pais);
  return { pais, nombre: `VALE ${pais}`, bandera: info.bandera, lineas, semaforo, entrega, puestos: medidos.length > 0, tendencia };
}

function tendenciaPais(bolsa: ReturnType<typeof useT>["bolsa"], pais: string) {
  if (!bolsa) return [];
  const mapa = new Map<string, number>();
  for (const g of bolsa.guias) {
    if (g.pais !== pais || !g.fecha_creacion) continue;
    mapa.set(g.fecha_creacion, (mapa.get(g.fecha_creacion) ?? 0) + 1);
  }
  return [...mapa.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-8).map(([fecha, guias]) => ({ fecha, guias }));
}
