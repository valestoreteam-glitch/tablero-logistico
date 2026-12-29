"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { fechaCorta, hoyColombia, MAX_FOTOS, MAX_FOTOS_LETRAS, textoParaCompartir, vigente, type Aviso } from "@/lib/avisos";
import { PAISES } from "@/lib/paises";
import { useAvisos } from "@/components/avisos/usar-avisos";

type Foto = { id: number; datos: string };

/** Reduce la foto y la pasa a JPEG para que suba rápido y se lea bien. */
async function preparar(archivo: File): Promise<string> {
  const img = await createImageBitmap(archivo);
  const escala = Math.min(1, 1600 / Math.max(img.width, img.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(img.width * escala);
  lienzo.height = Math.round(img.height * escala);
  const c = lienzo.getContext("2d");
  if (!c) throw new Error("sin lienzo");
  c.fillStyle = "#fff";
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  c.drawImage(img, 0, 0, lienzo.width, lienzo.height);
  return lienzo.toDataURL("image/jpeg", 0.82).split(",")[1];
}

export function Avisos() {
  const { avisos, error, cargar } = useAvisos();
  const [pais, setPais] = useState("Todos");
  const [anteriores, setAnteriores] = useState(false);
  const [abierto, setAbierto] = useState(false);

  const hoy = hoyColombia();
  const lista = useMemo(
    () => (avisos ?? []).filter((a) => vigente(a, hoy) !== anteriores && (pais === "Todos" || a.pais === pais)),
    [avisos, hoy, anteriores, pais],
  );

  return (
    <main className="av">
      <header className="vidrio av-cabeza">
        <div>
          <Link href="/" className="av-volver">← Sala de control</Link>
          <h1>Avisos</h1>
          <p>Vías, clima, feriados y fallas que informan las plataformas.</p>
        </div>
        <button className="av-principal" onClick={() => setAbierto(!abierto)}>{abierto ? "Cerrar" : "+ Agregar aviso"}</button>
      </header>

      {abierto && <Formulario paisInicial={pais === "Todos" ? "Chile" : pais} listo={async () => { setAbierto(false); setAnteriores(false); setPais("Todos"); await cargar(); }} />}

      <nav className="av-filtros" aria-label="Filtrar por país">
        {["Todos", ...PAISES.map((p) => p.nombre)].map((n) => (
          <button key={n} className={pais === n ? "chip activo" : "chip"} aria-pressed={pais === n} onClick={() => setPais(n)}>
            {PAISES.find((p) => p.nombre === n)?.bandera} {n}
          </button>
        ))}
        <button className={anteriores ? "chip activo" : "chip"} aria-pressed={anteriores} onClick={() => setAnteriores(!anteriores)}>Anteriores</button>
      </nav>

      {error && <p className="vidrio av-vacio" role="alert">{error}</p>}
      {!avisos && !error && <p className="vidrio av-vacio">Cargando…</p>}
      {avisos && lista.length === 0 && <p className="vidrio av-vacio">{anteriores ? "No hay avisos anteriores." : "No hay avisos vigentes."}</p>}
      <div className="av-lista">
        {lista.map((a) => <Tarjeta key={a.id} a={a} anterior={anteriores} cargar={cargar} />)}
      </div>
    </main>
  );
}

function Tarjeta({ a, anterior, cargar }: { a: Aviso; anterior: boolean; cargar: () => Promise<void> }) {
  const [nota, setNota] = useState("");
  const [espera, setEspera] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(textoParaCompartir(a));
      setNota("Copiado");
    } catch {
      setNota("No se pudo copiar");
    }
  }

  async function mover() {
    setEspera(true);
    const res = await fetch("/api/avisos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: a.id, archivado: !anterior }),
    }).catch(() => null);
    if (res?.ok) await cargar();
    else setNota("No se pudo cambiar el aviso.");
    setEspera(false);
  }

  return (
    <article className="vidrio av-tarjeta">
      <p className="av-datos">
        <b>{PAISES.find((p) => p.nombre === a.pais)?.bandera} {a.pais}</b>
        <span>{a.plataforma}</span>
        {a.transportadora && <span>{a.transportadora}</span>}
      </p>
      <h2>{a.titulo}</h2>
      {a.texto && <p className="av-texto">{a.texto}</p>}
      {a.fotos.length > 0 && (
        <div className="av-fotos">
          {a.fotos.map((f) => (
            <a key={f} href={`/api/avisos/foto/${f}`} target="_blank" rel="noreferrer" aria-label="Abrir la foto en grande">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/avisos/foto/${f}`} alt={`Foto del aviso: ${a.titulo}`} loading="lazy" />
            </a>
          ))}
        </div>
      )}
      <p className="av-fecha">Puesto el {fechaCorta(a.creado_en)}.{a.hasta ? ` Se muestra hasta el ${fechaCorta(a.hasta)}.` : ""}</p>
      <div className="av-acciones">
        <button className="boton" onClick={copiar}>Copiar para enviar</button>
        <button className="boton" onClick={mover} disabled={espera}>{anterior ? "Volver a mostrar" : "Quitar"}</button>
        <span role="status">{nota}</span>
      </div>
    </article>
  );
}

function Formulario({ paisInicial, listo }: { paisInicial: string; listo: () => Promise<void> }) {
  const [pais, setPais] = useState(paisInicial);
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [transportadora, setTransportadora] = useState("");
  const [plataforma, setPlataforma] = useState("Dropi");
  const [hasta, setHasta] = useState("");
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [error, setError] = useState("");
  const [espera, setEspera] = useState(false);
  const cuenta = useRef(0);

  async function agregar(archivos: File[]) {
    const imagenes = archivos.filter((f) => f.type.startsWith("image/"));
    if (!imagenes.length) return;
    setError(fotos.length + imagenes.length > MAX_FOTOS ? `Máximo ${MAX_FOTOS} fotos por aviso.` : "");
    try {
      const nuevas: Foto[] = [];
      for (const f of imagenes.slice(0, MAX_FOTOS - fotos.length)) nuevas.push({ id: ++cuenta.current, datos: await preparar(f) });
      setFotos((antes) => [...antes, ...nuevas].slice(0, MAX_FOTOS));
    } catch {
      setError("Esa foto no se pudo abrir. Pruebe con una captura de pantalla.");
    }
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (fotos.reduce((n, f) => n + f.datos.length, 0) > MAX_FOTOS_LETRAS) {
      setError("Las fotos juntas pesan demasiado. Quite una y guarde otro aviso con ella.");
      return;
    }
    setEspera(true);
    setError("");
    try {
      const res = await fetch("/api/avisos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pais, titulo, texto, transportadora, plataforma, hasta, fotos: fotos.map((f) => f.datos) }),
      });
      if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error);
      await listo();
    } catch (err) {
      setError((err instanceof Error && err.message) || "No se pudo guardar el aviso.");
      setEspera(false);
    }
  }

  return (
    <form
      className="vidrio av-form"
      onSubmit={guardar}
      onPaste={(e) => {
        const archivos = Array.from(e.clipboardData.files);
        if (archivos.length) {
          e.preventDefault();
          void agregar(archivos);
        }
      }}
    >
      <label>País
        <select value={pais} onChange={(e) => setPais(e.target.value)}>
          {PAISES.map((p) => <option key={p.nombre}>{p.nombre}</option>)}
        </select>
      </label>
      <label className="av-ancho">¿Qué pasa?
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={140} required placeholder="Ejemplo: Paro de camioneros, retrasos en entregas" />
      </label>
      <label className="av-todo">Texto del aviso (opcional)
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={6000} rows={4} placeholder="Pegue aquí el mensaje del canal de WhatsApp" />
      </label>
      <div className="av-todo av-subir">
        <label className="boton">
          Subir fotos
          <input type="file" accept="image/*" multiple onChange={(e) => { void agregar(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
        </label>
        <span>También puede pegar una foto con Ctrl + V.</span>
        {fotos.map((f) => (
          <span key={f.id} className="av-mini">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/jpeg;base64,${f.datos}`} alt="Foto lista para subir" />
            <button type="button" aria-label="Quitar esta foto" onClick={() => setFotos(fotos.filter((x) => x.id !== f.id))}>×</button>
          </span>
        ))}
      </div>
      <label>Plataforma
        <input value={plataforma} onChange={(e) => setPlataforma(e.target.value)} maxLength={40} />
      </label>
      <label>Transportadora (opcional)
        <input value={transportadora} onChange={(e) => setTransportadora(e.target.value)} maxLength={60} placeholder="Todas" />
      </label>
      <label>Mostrar hasta (opcional)
        <input type="date" value={hasta} min={hoyColombia()} onChange={(e) => setHasta(e.target.value)} />
      </label>
      <div className="av-todo av-acciones">
        <button className="av-principal" type="submit" disabled={espera}>{espera ? "Guardando…" : "Guardar aviso"}</button>
        {error && <span role="alert">{error}</span>}
      </div>
    </form>
  );
}
