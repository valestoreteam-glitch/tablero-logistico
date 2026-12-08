"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { armarCiudad } from "@/lib/ciudad-datos";
import { fechaColombia, horaColombia, miles } from "@/lib/formato";
import { PAISES } from "@/lib/paises";
import { PLATAFORMAS, resumenPlataforma } from "@/lib/plataformas";
import { useLineaODemo } from "@/lib/demo";

const Globo = dynamic(() => import("@/components/sala/Globo"), { ssr: false });
const TODOS = PAISES.map((p) => p.nombre);
const MARCA = "VALESTORETEAM";

/** Protector de pantalla: el globo girando solo, con aviones y cifras grandes en vivo. */
export function Pantalla() {
  const linea = useLineaODemo();
  const [reloj, setReloj] = useState("");
  const [hora, setHora] = useState("");
  const [movil, setMovil] = useState(false);
  const [paso, setPaso] = useState(0);

  useEffect(() => {
    const tick = () => { setReloj(fechaColombia()); setHora(horaColombia()); };
    tick();
    const a = window.setInterval(tick, 1000);
    const b = window.setInterval(() => setPaso((n) => n + 1), 8000);
    const r = () => setMovil(window.innerWidth < 800);
    r();
    window.addEventListener("resize", r);
    return () => { window.clearInterval(a); window.clearInterval(b); window.removeEventListener("resize", r); };
  }, []);

  const c = useMemo(() => armarCiudad(linea.bolsa, "Todos"), [linea.bolsa]);
  const plataformas = useMemo(
    () => PLATAFORMAS.map((p) => ({ p, r: resumenPlataforma(linea.bolsa, p) })).filter((x) => x.r && (x.r.pedidos > 0 || x.r.guias > 0)),
    [linea.bolsa],
  );
  const destacada = plataformas.length ? plataformas[paso % plataformas.length] : null;
  const vivo = linea.estado === "en_vivo";

  const cifras: [string, number | undefined][] = [
    ["Pedidos 30 días", c?.pedidos30],
    ["En tránsito", c?.transito],
    ["Novedades abiertas", c?.novedades],
    ["Entregados 30 días", c?.entregados30],
  ];

  const pantallaCompleta = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  };

  return (
    <main className="pantalla" onDoubleClick={pantallaCompleta}>
      <div className="p-globo">
        <Globo pais={null} token={0} encendidos={TODOS} arcos={TODOS.filter((n) => n !== "Colombia")} movil={movil} onPais={() => {}} onDistancia={() => {}} />
      </div>
      <header className="p-cabeza">
        <div>
          <p className="p-ojo">{MARCA} · LOGÍSTICA EN VIVO</p>
          <p className="p-hora">{hora}</p>
          <p className="p-fecha">{reloj}</p>
        </div>
        <span className={vivo ? "p-vivo" : "p-vivo off"}>{linea.demo ? "● Demostración" : vivo ? "● En vivo" : "Conectando"}</span>
      </header>
      <section className="p-cifras">
        {cifras.map(([n, v]) => (
          <div key={n}><b>{v == null ? "…" : miles(v)}</b><span>{n}</span></div>
        ))}
      </section>
      {destacada && destacada.r && (
        <section className="p-plataforma" key={destacada.p.id} style={{ ["--c" as string]: destacada.p.color }}>
          <span className="p-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/logo/${destacada.p.id}`} alt={destacada.p.nombre} />
          </span>
          <b>{miles(destacada.p.campo === "plataforma" ? destacada.r.pedidos : destacada.r.guias)}</b>
          <small>{destacada.p.campo === "plataforma" ? "pedidos" : "guías"} · {destacada.p.paises}</small>
        </section>
      )}
      <button className="p-boton" onClick={pantallaCompleta}>Pantalla completa</button>
    </main>
  );
}
