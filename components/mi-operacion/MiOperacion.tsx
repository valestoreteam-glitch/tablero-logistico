"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { StaticImageData } from "next/image";
import cl from "@/public/banderas/cl.svg";
import co from "@/public/banderas/co.svg";
import cr from "@/public/banderas/cr.svg";
import dom from "@/public/banderas/do.svg";
import ec from "@/public/banderas/ec.svg";
import gt from "@/public/banderas/gt.svg";
import hn from "@/public/banderas/hn.svg";
import ni from "@/public/banderas/ni.svg";
import pe from "@/public/banderas/pe.svg";
import ve from "@/public/banderas/ve.svg";
import { Comparacion, SelectorMes } from "@/components/sala/Comparacion";
import { ConectarPlataforma } from "./ConectarPlataforma";
import { SubirReporte, type Cambio } from "./SubirReporte";
import type { EstadoCuenta } from "@/lib/conectores";
import { CAMPOS, CLAVE, claveDe, errorDe, filasDe, leer, limpiar, VACIO, type Registros } from "@/lib/mi-operacion";
import { PLATAFORMA, PLATAFORMAS_PAIS, plataformasDe } from "@/lib/plataformas-pais";
import { cerradas, mesActual, moverMes, nombreMes, pctDevolucion } from "@/lib/resumen-mes";
import "./mi-operacion.css";

// Las banderas van dentro del paquete de la página: así no hay que abrir ninguna otra ruta sin clave.
const BANDERA: Record<string, StaticImageData> = { Colombia: co, Guatemala: gt, Honduras: hn, Nicaragua: ni, "Costa Rica": cr, Perú: pe, Ecuador: ec, "República Dominicana": dom, Venezuela: ve, Chile: cl };
const PAISES = Object.keys(PLATAFORMAS_PAIS);
const ROTULO = { despachadas: "Guías despachadas", entregadas: "Entregadas", devueltas: "Devueltas" };
const CLAVE_PAIS = "vale-mi-operacion-pais";

const fecha = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long" });

// eslint-disable-next-line @next/next/no-img-element
const Bandera = ({ pais }: { pais: string }) => <img src={BANDERA[pais].src} alt="" width={28} height={21} />;

export function MiOperacion() {
  const [propios, setReg] = useState<Registros | null>(null);
  const [cuenta, setCuenta] = useState<EstadoCuenta | null>(null);
  const [abriendo, setAbriendo] = useState(true);
  const [caida, setCaida] = useState(false);
  const [pais, setPais] = useState("Colombia");
  const [mes, setMes] = useState("");
  const [aviso, setAviso] = useState("");
  const archivo = useRef<HTMLInputElement>(null);

  // Se lee en el navegador: la página sale vacía del servidor.
  useEffect(() => {
    setMes(mesActual());
    try { const p = localStorage.getItem(CLAVE_PAIS); if (p && PAISES.includes(p)) setPais(p); } catch { /* navegador sin memoria */ }
  }, []);

  // Con cuenta, las guías llegan del servidor: al abrir y luego cada minuto, con la pestaña a la vista.
  useEffect(() => {
    let vivo = true, reloj = 0;
    const pedir = async (method: "GET" | "POST") => {
      const res = await fetch("/api/mi-operacion", { method, cache: "no-store" });
      if (res.status === 401) return "sin" as const;
      if (!res.ok) throw new Error();
      return (await res.json()) as EstadoCuenta;
    };
    const vuelta = async (method: "GET" | "POST") => {
      if (document.hidden) return true;
      try {
        const e = await pedir(method);
        if (!vivo) return false;
        setCuenta(e === "sin" ? null : e); setCaida(false);
        return e !== "sin";
      } catch { if (vivo) setCaida(true); return true; }
    };
    void vuelta("GET").then(async (sigue) => {
      if (!vivo) return;
      setAbriendo(false);
      if (!sigue) return;
      await vuelta("POST");
      if (vivo) reloj = window.setInterval(() => void vuelta("POST"), 60000);
    });
    return () => { vivo = false; window.clearInterval(reloj); };
  }, []);

  const idCuenta = cuenta?.id;
  const claveLocal = idCuenta ? `${CLAVE}:${idCuenta}` : CLAVE;
  useEffect(() => {
    setReg(leer(claveLocal));
    const otra = (e: StorageEvent) => { if (e.key === claveLocal) setReg(leer(claveLocal)); };
    window.addEventListener("storage", otra);
    return () => window.removeEventListener("storage", otra);
  }, [claveLocal]);

  const conexion = (plat: string, p: string) => cuenta?.conexiones.find((c) => c.plataforma === plat && c.pais === p);
  // Lo que llega solo manda. Con avisos, el mes en que se conectó llega incompleto: ahí vale el reporte si trae más guías.
  const reg = useMemo<Registros | null>(() => {
    if (!propios || !cuenta) return propios;
    const r: Registros = { ...propios };
    for (const [k, v] of Object.entries(cuenta.registros)) {
      const [, p, plat] = k.split("|");
      const porLlave = cuenta.conexiones.some((c) => c.plataforma === plat && c.pais === p && c.tipo === "llave");
      if (porLlave || (r[k]?.despachadas ?? 0) <= v.despachadas) r[k] = v;
    }
    return r;
  }, [propios, cuenta]);

  const guardar = (r: Registros) => {
    setReg(r);
    try { localStorage.setItem(claveLocal, JSON.stringify(r)); setAviso(""); }
    catch { setAviso("Este navegador no deja guardar. Descargue el respaldo antes de cerrar la página."); }
  };
  const elegir = (p: string) => { setPais(p); try { localStorage.setItem(CLAVE_PAIS, p); } catch { /* igual funciona */ } };

  const escribir = (plat: string, campo: (typeof CAMPOS)[number], texto: string) => {
    if (!propios) return;
    const limpio = texto.replace(/\D/g, "").slice(0, 7);
    const k = claveDe(mes, pais, plat);
    const fila = { ...(propios[k] ?? VACIO), reporte: undefined, [campo]: limpio === "" ? null : Number(limpio) };
    const nuevo = { ...propios };
    if (CAMPOS.some((c) => fila[c] != null)) nuevo[k] = fila; else delete nuevo[k];
    guardar(nuevo);
  };

  const aplicar = (plat: string, cambios: Cambio[]) => {
    if (!propios || !cambios.length) return;
    const nuevo = { ...propios };
    for (const c of cambios) nuevo[claveDe(c.mes, c.pais, plat)] = { ...c.total, reporte: new Date().toLocaleDateString("en-CA") };
    guardar(nuevo);
    // Se muestra lo que se acaba de cargar.
    const ultimo = cambios.find((c) => c.mes === mes && c.pais === pais) ?? cambios[cambios.length - 1];
    if (ultimo.pais !== pais) elegir(ultimo.pais);
    setMes(ultimo.mes);
  };

  const filas = useMemo(() => (reg && mes ? filasDe(reg, pais, mes) : []), [reg, pais, mes]);
  const meses = useMemo(() => {
    const s = new Set(Object.keys(reg ?? {}).filter((k) => k.split("|")[1] === pais).map((k) => k.slice(0, 7)));
    return [...s].sort().reverse().map((m) => ({ m, filas: filasDe(reg ?? {}, pais, m).filter((f) => f.hay) })).filter((x) => x.filas.length);
  }, [reg, pais]);
  const conDatos = useMemo(() => new Set(Object.keys(reg ?? {}).map((k) => k.split("|")[1])), [reg]);

  const descargar = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ tipo: CLAVE, registros: reg }, null, 1)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `mi-operacion-${mes}.json`; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    setAviso("Respaldo descargado. Guárdelo: sirve para pasar sus datos a otro equipo.");
  };
  const traer = async (f: File | undefined) => {
    if (!f || !propios) return;
    try {
      const nuevos = limpiar((JSON.parse(await f.text()) as { registros?: unknown }).registros);
      const n = Object.keys(nuevos).length;
      if (!n) throw new Error();
      // Lo que ya está escrito aquí manda: el respaldo solo llena lo que falta.
      const agregados = Object.keys(nuevos).filter((k) => !propios[k]).length;
      guardar({ ...nuevos, ...propios });
      setAviso(`Se agregaron ${agregados} registros.${n > agregados ? ` ${n - agregados} ya los tenía aquí y quedaron como estaban.` : ""}`);
    } catch { setAviso("Ese archivo no es un respaldo de «Mi operación». No se cambió nada."); }
    if (archivo.current) archivo.current.value = "";
  };

  const salir = async () => { await fetch("/api/acceso", { method: "DELETE" }); window.location.href = "/acceso"; };

  if (!reg || abriendo) return <main className="mo"><p>Abriendo…</p></main>;
  const plataformas = plataformasDe(pais);

  return (
    <main className="mo">
      {cuenta
        ? <p className="mo-quien">Cuenta de <b>{cuenta.nombre}</b> <button type="button" onClick={() => void salir()}>Salir</button></p>
        : <Link className="mo-volver" href="/" prefetch={false}><span aria-hidden="true">←</span> Volver al panel central</Link>}
      <header>
        <h1>Mi operación</h1>
        <p>{cuenta ? "Conecte su plataforma una sola vez y sus guías entran solas." : "Suba el reporte de guías que descarga de su plataforma y los números se llenan solos."} Empiece el mes en que empiece a pautar: los meses sin datos quedan vacíos y no cuentan como cero.</p>
        {caida && <p role="alert">No se pudieron traer sus guías. Se sigue intentando solo.</p>}
      </header>

      <nav className="mo-paises" aria-label="País">
        {PAISES.map((p) => (
          <button key={p} type="button" aria-pressed={p === pais} onClick={() => elegir(p)}>
            <Bandera pais={p} /> {p}{conDatos.has(p) && <i title="Tiene datos" />}
          </button>
        ))}
      </nav>

      <section className="mo-mes">
        <h2><Bandera pais={pais} /> {pais}</h2>
        <SelectorMes mes={mes} texto={nombreMes(mes)} onCambio={(n) => setMes(moverMes(mes, n))} tope={mes >= mesActual()} />
      </section>

      <section className="mo-fichas" aria-label="Sus guías por plataforma">
        {plataformas.map((id) => {
          const r = reg[claveDe(mes, pais, id)] ?? VACIO;
          // Las casillas a mano solo muestran lo que la persona escribió o subió, no lo que entra solo.
          const m = propios?.[claveDe(mes, pais, id)] ?? VACIO;
          const e = errorDe(m);
          return (
            <fieldset key={id} style={{ ["--c" as string]: PLATAFORMA[id].color }}>
              <legend>{PLATAFORMA[id].nombre}</legend>
              {cuenta && <ConectarPlataforma key={`${pais}-conectar`} plataforma={id} pais={pais} conexion={conexion(id, pais)} onCambio={setCuenta} />}
              {conexion(id, pais)?.tipo !== "llave" && <SubirReporte key={pais} plataforma={id} pais={pais} registros={reg} onAplicar={(c) => aplicar(id, c)} />}
              {conexion(id, pais)?.tipo !== "llave" && <details open={!m.reporte && m.despachadas != null}>
                <summary>{m.reporte ? "Corregir los números a mano" : "No tengo el reporte: escribirlo a mano"}</summary>
                {CAMPOS.map((c) => (
                  <label key={c} htmlFor={`${id}-${c}`}>
                    {ROTULO[c]}
                    <input id={`${id}-${c}`} inputMode="numeric" autoComplete="off" value={m[c] ?? ""} onChange={(ev) => escribir(id, c, ev.target.value)} aria-invalid={!!e} />
                  </label>
                ))}
              </details>}
              {r.reporte && <p className="mo-origen">{nombreMes(mes)}: {r.despachadas?.toLocaleString("es-CO")} guías, del reporte subido el {fecha(r.reporte)}.</p>}
              {e && <p role="alert">{e}</p>}
            </fieldset>
          );
        })}
      </section>

      <section className="mo-resumen">
        <h2>{plataformas.length > 1 ? "Sus plataformas, lado a lado" : "Su resumen"} · {nombreMes(mes)}</h2>
        <Comparacion filas={filas} pais={pais} mes={mes} vacio={cuenta ? "Conecte arriba su plataforma o suba el reporte, y aquí aparece el resumen." : "Suba arriba el reporte de su plataforma y aquí aparece el resumen."} />
      </section>

      {meses.length > 0 && (
        <section className="mo-historia">
          <h2>Mes a mes en {pais}</h2>
          {meses.map(({ m, filas: fs }) => (
            <button key={m} type="button" onClick={() => setMes(m)} aria-pressed={m === mes}>
              <b>{nombreMes(m)}</b>
              {fs.map((f) => {
                const p = pctDevolucion(f);
                return <span key={f.id} style={{ ["--c" as string]: f.color }}><i />{f.nombre}: {f.despachadas.toLocaleString("es-CO")} guías{p == null ? "" : `, ${p.toFixed(1).replace(".", ",")} % de devolución`}{cerradas(f) < f.despachadas ? `, ${(f.despachadas - cerradas(f)).toLocaleString("es-CO")} sin cerrar` : ""}</span>;
              })}
            </button>
          ))}
        </section>
      )}

      <footer>
        {cuenta && <p>De cada guía que entra sola guardamos el número del pedido, el día y su estado, sin datos de sus clientes. Su llave se guarda cifrada y puede desconectarla cuando quiera. Quien le dio esta cuenta administra el servicio.</p>}
        <p>Los reportes se leen en su propio equipo y no se envían a ninguna parte: de ellos solo se guardan los totales, únicamente en este navegador. Si borra el historial o cambia de equipo se pierden, así que descargue un respaldo cada mes.</p>
        <div>
          <button type="button" onClick={descargar} disabled={!Object.keys(reg).length}>Descargar respaldo</button>
          <button type="button" onClick={() => archivo.current?.click()}>Traer respaldo</button>
          <input ref={archivo} type="file" accept="application/json,.json" hidden onChange={(e) => void traer(e.target.files?.[0])} />
        </div>
        {aviso && <p role="status" className="mo-aviso">{aviso}</p>}
      </footer>
    </main>
  );
}
