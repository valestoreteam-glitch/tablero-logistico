"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ProveedorTablero, VISTAS, type Detalle, type Vista } from "@/components/tablero/contexto";
import { VistaAsesores } from "@/components/tablero/asesores";
import { VistaBono, VistaCaja, VistaConexiones, VistaDespacho, VistaEntregas, VistaNovedades, VistaResumen, VistaSemaforo, VistaTransportadoras, VistaUnmerco } from "@/components/tablero/vistas";
import { fechaColombia, horaColombia } from "@/lib/formato";
import { f1 } from "@/lib/formato";
import { armarKpis, estadoKpi } from "@/lib/kpis";
import { transportadorasVivas } from "@/lib/medir";
import { COLOR_TR, PAISES, paisPorNombre } from "@/lib/paises";
import { useLineaODemo } from "@/lib/demo";
import { Navegacion } from "@/components/agentes/comun";
import "@/components/agentes/agentes.css";

type Alerta = { id: number; texto: string; pais: string };

export function Tablero() {
  const linea = useLineaODemo();
  const [vista, setVista] = useState<Vista>("resumen");
  const [pais, setPais] = useState("Todos");
  const [tr, setTr] = useState("Todas");
  const [detalle, setDetalle] = useState<Detalle>({
    titulo: "Tablero logístico",
    texto: "Elija un país o una transportadora. Cada tarjeta, barra, anillo, ciudad y país del mapa abre este detalle y recalcula el tablero.",
  });
  const [bonoSim, setBonoSim] = useState({ ent: 96, desp: 95, dev: 8, can: 4 });
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [reloj, setReloj] = useState("");
  const [pantalla, setPantalla] = useState(false);
  const firma = useRef<string | null>(null);
  const avisoId = useRef(1);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("pais");
    if (q && paisPorNombre(q)) setPais(q);
  }, []);

  useEffect(() => {
    const tick = () => setReloj(`${fechaColombia()} · ${horaColombia()} , hora de Colombia`);
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const alCambiar = () => {
      const activo = document.fullscreenElement != null;
      setPantalla(activo);
      document.body.classList.toggle("modo-tv", activo);
    };
    document.addEventListener("fullscreenchange", alCambiar);
    return () => document.removeEventListener("fullscreenchange", alCambiar);
  }, []);

  useEffect(() => {
    const partes = PAISES.flatMap((p) =>
      armarKpis(p.nombre, "Todas", linea.bolsa).map((k) => {
        const cifra = k.valor == null ? "" : k.unidad === "%" ? `${f1(k.valor)} %` : `${f1(k.valor)} días`;
        return `${p.nombre}|${k.id}|${estadoKpi(k)}|${cifra}|${k.nombre}`;
      }),
    );
    const ahora = partes.join(";");
    if (firma.current === null) {
      firma.current = ahora;
      return;
    }
    const antes = new Map(firma.current.split(";").filter(Boolean).map((s) => {
      const [paisA, id, est] = s.split("|");
      return [`${paisA}|${id}`, est];
    }));
    const nuevas: Alerta[] = [];
    for (const s of partes) {
      const [paisA, id, est, valor, nombre] = s.split("|");
      const previo = antes.get(`${paisA}|${id}`);
      if (previo && previo !== "rojo" && est === "rojo") {
        nuevas.push({
          id: avisoId.current++,
          pais: paisA,
          texto: `${nombre} en ${paisA} pasó a rojo${valor ? ` (${valor})` : ""}.`,
        });
      }
    }
    if (nuevas.length) setAlertas((prev) => [...nuevas, ...prev].slice(0, 3));
    firma.current = ahora;
  }, [linea.bolsa, linea.estado]);

  const info = paisPorNombre(pais);
  const carriers = useMemo(() => {
    if (!info) return [];
    const vivas = linea.bolsa ? transportadorasVivas(linea.bolsa, pais) : [];
    return [...info.transp, ...vivas.filter((v) => !info.transp.includes(v))];
  }, [info, linea.bolsa, pais]);

  const valor = {
    vista,
    setVista,
    pais,
    tr,
    elegirPais: (siguiente: string) => {
      setPais(siguiente);
      setTr("Todas");
      setDetalle({ titulo: siguiente === "Todos" ? "Todos los países" : siguiente, texto: "El tablero se recalculó con este país. Las transportadoras volvieron a «Todas»." });
    },
    setTr: (siguiente: string) => {
      setTr(siguiente);
      setDetalle({ titulo: siguiente, texto: siguiente === "Todas" ? "Se quitó el filtro de transportadora." : `Todo el tablero muestra solo ${siguiente}.` });
    },
    linea,
    bolsa: linea.bolsa,
    abrir: setDetalle,
    bonoSim,
    setBono: (parcial: Partial<typeof bonoSim>) => setBonoSim((prev) => ({ ...prev, ...parcial })),
  };

  const etiqueta = linea.estado === "en_vivo" ? "En vivo" : linea.estado === "conectando" ? "Conectando" : "Sin conexión";

  return (
    <ProveedorTablero valor={valor}>
      <main className="tablero">
        <Navegacion />
        <header className="marca">
          <div>
            <div className="ojo">VALESTORETEAM · TABLERO LOGÍSTICO</div>
            <h1>Sala de control</h1>
            <p className="sub">Despacho, montaje, transportadoras, novedades, entregas, devoluciones y flujo de caja. Diez países de contraentrega. Lo que no tiene cifra dice pendiente de datos.</p>
            <div className="pestanas">
              {VISTAS.map((v) => (
                <button key={v.id} className={`pestana ${vista === v.id ? "activo" : ""}`} onClick={() => setVista(v.id)}>{v.nombre}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 220 }}>
            <button className="estado-vivo" onClick={() => setVista("conexiones")}>
              <div style={{ fontWeight: 800 }}><span className={`punto ${linea.estado}`} />{etiqueta}</div>
              <div className="nota">{linea.nota}</div>
            </button>
            <button className="boton" onClick={() => {
              if (!document.fullscreenElement) void document.documentElement.requestFullscreen();
              else void document.exitFullscreen();
            }}>{pantalla ? "Salir de la pantalla" : "Pantalla de televisor"}</button>
            <div className="nota">{reloj}</div>
          </div>
        </header>

        <section className="panel" style={{ marginTop: 14 }}>
          <div className="ojo">PAÍS</div>
          <div className="fila-controles">
            <button className={`chip ${pais === "Todos" ? "activo" : ""}`} onClick={() => valor.elegirPais("Todos")}>Todos los países</button>
            {PAISES.map((p) => (
              <button key={p.nombre} data-pais={p.nombre} className={`chip ${pais === p.nombre ? "activo" : ""}`} onClick={() => valor.elegirPais(p.nombre)}>{p.bandera} {p.nombre}</button>
            ))}
          </div>
          <div className="ojo" style={{ marginTop: 12 }}>TRANSPORTADORA {pais !== "Todos" ? `· ${pais.toUpperCase()}` : ""}</div>
          {pais === "Todos" ? (
            <p className="ayuda">Elija un país para ver solo sus transportadoras.</p>
          ) : info?.pendTransp && carriers.length === 0 ? (
            <p className="ayuda">Pendiente de datos para {pais}: las transportadoras las pasará el dueño cuando se las entreguen.</p>
          ) : (
            <div className="fila-controles">
              <button className={`chip ${tr === "Todas" ? "activo" : ""}`} onClick={() => valor.setTr("Todas")}>Todas</button>
              {carriers.map((n) => (
                <button key={n} data-tr={n} className={`chip ${tr === n ? "activo" : ""}`} style={tr === n ? { background: COLOR_TR[n] ?? undefined } : undefined} onClick={() => valor.setTr(n)}>{n}</button>
              ))}
            </div>
          )}
        </section>

        <aside className="detalle" aria-live="polite">
          <h3>{detalle.titulo}</h3>
          <p>{detalle.texto}</p>
          {linea.estado === "en_vivo" && <p className="nota">Los números con filas nuevas se recalculan solos, sin recargar.</p>}
        </aside>

        {vista === "resumen" && <VistaResumen />}
        {vista === "despacho" && <VistaDespacho />}
        {vista === "entregas" && <VistaEntregas />}
        {vista === "novedades" && <VistaNovedades />}
        {vista === "transportadoras" && <VistaTransportadoras />}
        {vista === "semaforo" && <VistaSemaforo />}
        {vista === "caja" && <VistaCaja />}
        {vista === "unmerco" && <VistaUnmerco />}
        {vista === "bono" && <VistaBono />}
        {vista === "asesores" && <VistaAsesores />}
        {vista === "conexiones" && <VistaConexiones />}

        <p className="nota" style={{ textAlign: "center", marginTop: 22 }}>
          Fuentes de respaldo: historial Effi Colombia, semáforo de ciudades, planilla del 1 al 5 de marzo de 2026, tablero Unmerco de enero a mayo de 2026, plan de bodegas de junio de 2026 y bases de cobertura. Nada inventado.
        </p>
      </main>

      {alertas.length > 0 && (
        <div className="alerta">
          {alertas.map((a) => (
            <article key={a.id}>
              <div>
                <b>Alerta roja.</b> {a.texto}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button className="boton" onClick={() => { valor.elegirPais(a.pais); setAlertas((prev) => prev.filter((x) => x.id !== a.id)); }}>Ver país</button>
                <button className="boton" aria-label="Cerrar alerta" onClick={() => setAlertas((prev) => prev.filter((x) => x.id !== a.id))}>✕</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </ProveedorTablero>
  );
}

