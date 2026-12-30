"use client";

import { useEffect, useMemo, useState } from "react";
import { PAGINAS_EFFI, type AvisoEffi, type PaisEffi, type RespuestaAvisos, type TipoAviso } from "@/lib/effi-avisos";
import { limpio } from "@/lib/leer-direccion";
import { APRENDER, CASOS, DEVOLUCION_NORMAL_CO, consultaPqr, plazoDe, plazoTxt, pruebasDe, RECLAMOS, sinPlazoTxt, ultimoDia, ZONAS, type Caso } from "@/lib/pqr-effi";

const AMARILLO = "#fbbf24", CIELO = "#38bdf8", ROJO = "#fb7185", VERDE = "#34d399";
const TIPO: Record<TipoAviso, { txt: string; color: string }> = {
  "sin-servicio": { txt: "Sin servicio", color: ROJO }, "zona-roja": { txt: "Zona roja", color: ROJO }, retraso: { txt: "Retraso o cambio", color: AMARILLO },
  oficina: { txt: "Solo en oficina", color: CIELO }, informa: { txt: "Información", color: VERDE }, normal: { txt: "Normal", color: VERDE },
};
const CAMPO = { padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(34,211,238,.45)", background: "#06122a", color: "inherit", font: "inherit", fontSize: 16, width: "min(100%, 320px)" } as const;
const enlace = { color: CIELO, fontWeight: 700 } as const;

function Aviso({ a, nuevo, abierto }: { a: AvisoEffi; nuevo: boolean; abierto: boolean }) {
  const largo = a.texto.length > 260 && !abierto;
  const corte = a.texto.slice(0, 180).replace(/\s+\S*$/, "");
  return (
    <div style={{ borderLeft: `3px solid ${TIPO[a.tipo].color}`, paddingLeft: 10, margin: "10px 0" }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: TIPO[a.tipo].color }}>{TIPO[a.tipo].txt}{nuevo && <span style={{ color: "white" }}> · Nuevo</span>}</div>
      {largo ? <details><summary style={{ cursor: "pointer", fontSize: 14 }}>{corte}… <b>Ver todo</b></summary><div style={{ whiteSpace: "pre-line", fontSize: 14, marginTop: 6 }}>{a.texto}</div></details> : <div style={{ whiteSpace: "pre-line", fontSize: 14 }}>{a.texto}</div>}
    </div>
  );
}

// Lo que frena una entrega va primero.
const ORDEN: TipoAviso[] = ["sin-servicio", "zona-roja", "oficina", "retraso", "informa", "normal"];

function Transportadora({ nombre, avisos, abierto, esNuevo }: { nombre: string; avisos: AvisoEffi[]; abierto: boolean; esNuevo: (a: AvisoEffi) => boolean }) {
  const [todos, setTodos] = useState(false);
  const lista = [...avisos].sort((a, b) => Number(esNuevo(b)) - Number(esNuevo(a)) || ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo));
  const faltan = abierto || todos ? 0 : Math.max(0, lista.length - 3);
  return (
    <div className="caja" style={{ cursor: "default" }}>
      <div style={{ fontWeight: 800, fontSize: 17 }}>{nombre}</div>
      {lista.slice(0, lista.length - faltan).map((a) => <Aviso key={a.texto} a={a} abierto={abierto} nuevo={esNuevo(a)} />)}
      {faltan > 0 && <button className="chip" onClick={() => setTodos(true)}>Ver {faltan === 1 ? "1 aviso más" : `${faltan} avisos más`}</button>}
    </div>
  );
}

function Avisos({ pais }: { pais: PaisEffi }) {
  const [r, setR] = useState<RespuestaAvisos | null>(null);
  const [falla, setFalla] = useState(false);
  const [vistos, setVistos] = useState<string[] | null>(null);
  const [busca, setBusca] = useState("");
  const url = PAGINAS_EFFI[pais].url;

  useEffect(() => {
    const clave = `effi-avisos-${pais}`;
    try { setVistos(JSON.parse(localStorage.getItem(clave) ?? "null") as string[] | null); } catch { /* sin memoria del navegador no se marca nada como nuevo */ }
    let vivo = true;
    const traer = async () => {
      try {
        const x = await fetch(`/api/avisos-effi/${pais}`);
        if (!x.ok) throw new Error(String(x.status));
        const j = (await x.json()) as RespuestaAvisos;
        if (!vivo) return;
        setR(j); setFalla(false);
        try { localStorage.setItem(clave, JSON.stringify(j.transportadoras.flatMap((t) => t.avisos.map((a) => `${t.transportadora}|${a.texto}`)))); } catch { /* igual se muestran */ }
      } catch { if (vivo) setFalla(true); }
    };
    void traer();
    const reloj = setInterval(() => void traer(), 15 * 60 * 1000);
    return () => { vivo = false; clearInterval(reloj); };
  }, [pais]);

  const q = limpio(busca);
  const grupos = useMemo(() => (r?.transportadoras ?? []).map((t) => ({ ...t, avisos: t.avisos.filter((a) => (q ? limpio(a.texto).includes(q) : a.tipo !== "normal")) })).filter((t) => t.avisos.length), [r, q]);
  const bien = (r?.transportadoras ?? []).filter((t) => t.avisos.every((a) => a.tipo === "normal")).map((t) => t.transportadora);

  return (
    <div>
      <p className="nota">Lo que Effi tiene publicado en este momento. Effi no le pone fecha a los avisos: si uno le frena un pedido, confírmelo. <a href={url} target="_blank" rel="noreferrer" style={enlace}>Ver la página de Effi</a></p>
      {falla && <p style={{ color: AMARILLO, fontWeight: 700, marginTop: 8 }}>{r ? "No se pudo actualizar: abajo está la última lectura." : "Effi no respondió. Abra su página con el enlace de arriba."}</p>}
      {!r && !falla && <p style={{ marginTop: 8 }}>Leyendo la página de Effi…</p>}
      {r && (
        <>
          <div className="fila-controles" style={{ alignItems: "center" }}>
            <input aria-label="Buscar ciudad en los avisos" placeholder="Buscar ciudad o barrio" value={busca} onChange={(e) => setBusca(e.target.value)} style={CAMPO} />
            <span className="nota" style={{ margin: 0 }}>Leído: {new Date(r.leido).toLocaleString("es-CO", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}</span>
          </div>
          {!q && bien.length > 0 && <p style={{ marginTop: 10 }}><b style={{ color: VERDE }}>Operan con normalidad:</b> {bien.join(", ")}.</p>}
          <div aria-live="polite">{q && !grupos.length && <p style={{ marginTop: 10 }}>Ningún aviso menciona «{busca.trim()}».</p>}</div>
          <div className="rejilla-2" style={{ marginTop: 10, alignItems: "start" }}>
            {grupos.map((t) => <Transportadora key={t.transportadora} nombre={t.transportadora} avisos={t.avisos} abierto={!!q} esNuevo={(a) => !!vistos && !vistos.includes(`${t.transportadora}|${a.texto}`)} />)}
          </div>
        </>
      )}
    </div>
  );
}

function Reclamos({ pais }: { pais: PaisEffi }) {
  const lista = RECLAMOS[pais];
  const [tr, setTr] = useState(lista.length === 1 ? lista[0].transportadora : "");
  const [caso, setCaso] = useState<Caso | "">("");
  const [fecha, setFecha] = useState("");
  const [guia, setGuia] = useState("");
  const [copiado, setCopiado] = useState("");
  const r = lista.find((x) => x.transportadora === tr);
  const c = CASOS.find((x) => x.id === caso);
  const p = r && c ? plazoDe(r, c.id) : null;
  const fin = p && fecha ? ultimoDia(fecha, p) : null;
  const vencido = !!fin && new Date(fin).setHours(23, 59, 59) < Date.now();
  const pruebas = r && c ? pruebasDe(r, c.id) : [];
  const mensaje = c ? `Hola. Quiero radicar un reclamo (PQR).\nGuía: ${guia.trim() || "[número de guía]"}\nTransportadora: ${tr}\nCaso: ${c.nombre}\n${c.desde}: ${fecha ? fecha.split("-").reverse().join("/") : "[fecha]"}\nQué pasó: [explicar]\nPido ${c.pide}.\nAdjunto:\n${pruebas.map((x) => `- ${x}`).join("\n")}` : "";
  const copiar = async () => { try { await navigator.clipboard.writeText(mensaje); setCopiado("Copiado"); } catch { setCopiado("No se pudo copiar: selecciónelo a mano"); } };

  return (
    <div>
      <p className="nota">Solo para guías creadas en Effi. El reclamo se le envía al asesor de logística y novedades de Effi. Las guías de otra plataforma se reclaman allá.</p>
      <div className="fila-controles"><span className="nota">Transportadora:</span>{lista.map((x) => <button key={x.transportadora} className={`chip ${x.transportadora === tr ? "activo" : ""}`} aria-pressed={x.transportadora === tr} onClick={() => { setTr(x.transportadora); setCopiado(""); }}>{x.transportadora}</button>)}</div>
      <div className="fila-controles"><span className="nota">Qué pasó:</span>{CASOS.map((x) => <button key={x.id} className={`chip ${x.id === caso ? "activo" : ""}`} aria-pressed={x.id === caso} onClick={() => { setCaso(x.id); setFecha(""); setCopiado(""); }}>{x.nombre}</button>)}</div>
      {r && c && (
        <div style={{ marginTop: 14 }}>
          <p style={{ fontSize: 17, fontWeight: 800 }}>{p ? `Plazo: ${plazoTxt(p)}.` : sinPlazoTxt(c.id)}</p>
          <div className="fila-controles" style={{ alignItems: "end" }}>
            <label style={{ display: "grid", gap: 4, fontSize: 13 }}>{c.desde}<input type="date" value={fecha} onChange={(e) => { setFecha(e.target.value); setCopiado(""); }} style={CAMPO} /></label>
            <label style={{ display: "grid", gap: 4, fontSize: 13 }}>Número de guía<input value={guia} onChange={(e) => { setGuia(e.target.value); setCopiado(""); }} style={CAMPO} /></label>
          </div>
          <div aria-live="polite">
            {fin && <p style={{ marginTop: 10, fontWeight: 800, color: vencido ? ROJO : VERDE }}>{vencido ? "El plazo ya pasó: era hasta el " : "Reclame a más tardar el "}{fin.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}.{p?.u === "horas" ? ` Cuentan ${p.n} horas desde que lo recibieron.` : ""}</p>}
            {fin && p?.u === "habiles" && <p className="nota">Cuenta de lunes a viernes sin descontar festivos. Con festivos habría más días, así que esta fecha es segura.</p>}
          </div>
          <p style={{ marginTop: 12 }}><b>Pruebas que debe juntar:</b></p>
          <ul style={{ margin: "4px 0 0", paddingLeft: 20, listStyle: "disc" }}>{pruebas.map((x) => <li key={x}>{x}</li>)}</ul>
          {r.extra && <p style={{ marginTop: 8 }}>{r.extra}</p>}
          {c.id !== "flete" && <p style={{ marginTop: 8 }}><b>Cuánto reconocen:</b> {r.paga}</p>}
          <p style={{ marginTop: 12 }}><b>Mensaje para el asesor de Effi:</b></p>
          <p className="nota" style={{ whiteSpace: "pre-line", userSelect: "all", fontSize: 14, margin: "6px 0 8px" }}>{mensaje}</p>
          <div className="fila-controles"><button className="chip" onClick={() => void copiar()}>Copiar mensaje</button><span className="nota" aria-live="polite">{copiado}</span></div>
        </div>
      )}
      <div className="rejilla-2" style={{ marginTop: 14 }}>
        <div className="caja" style={{ cursor: "default" }}>
          <b>¿Ya radicó el reclamo?</b>
          <p style={{ fontSize: 14, margin: "6px 0" }}>Responden en 15 días hábiles. Búsquelo por número de guía en la pestaña «Consulta» de la hoja de Effi.</p>
          <a href={consultaPqr(pais)} target="_blank" rel="noreferrer" style={enlace}>Consultar un reclamo</a>
        </div>
        <div className="caja" style={{ cursor: "default" }}>
          <b>Para no perder el reclamo</b>
          <p style={{ fontSize: 14, margin: "6px 0 0" }}>Si el paquete llega abierto o golpeado, escríbalo en la guía al recibirlo. Si le piden documentos, tiene 5 días hábiles para enviarlos: después lo dan por desistido. No aceptan reclamos de cajas misteriosas.</p>
        </div>
        {pais === "colombia" && (
          <div className="caja" style={{ cursor: "default" }}>
            <b>Devoluciones que sí se pueden reclamar</b>
            <p style={{ fontSize: 14, margin: "6px 0 0" }}>Lo devolvieron antes del plazo. Usted respondió la novedad y no volvieron a ofrecerlo (no aplica con Servientrega ni Interrapidísimo). O su respuesta no le llegó a la transportadora por una falla del sistema.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Lista({ titulo, color, puntos }: { titulo: string; color: string; puntos: string[] }) {
  return (
    <div className="caja" style={{ cursor: "default" }}>
      <div style={{ fontWeight: 800, fontSize: 17, color }}>{titulo}</div>
      <ul style={{ margin: "6px 0 0", paddingLeft: 18, listStyle: "disc", fontSize: 14 }}>{puntos.map((x) => <li key={x} style={{ margin: "5px 0" }}>{x}</li>)}</ul>
    </div>
  );
}

function Aprender({ pais, montar }: { pais: PaisEffi; montar: () => void }) {
  const lista = RECLAMOS[pais];
  return (
    <div>
      <h3 style={{ margin: "6px 0 4px", fontSize: 18 }}>¿Qué es un PQR?</h3>
      <p>{APRENDER.que}</p>
      <div className="rejilla-2" style={{ marginTop: 12, alignItems: "start" }}>
        <Lista titulo="Por qué se monta" color={AMARILLO} puntos={APRENDER.porQue} />
        <Lista titulo="Para qué se monta" color={VERDE} puntos={APRENDER.paraQue} />
        <Lista titulo="Cuándo no se monta" color={ROJO} puntos={pais === "colombia" ? [...APRENDER.noEs, DEVOLUCION_NORMAL_CO] : APRENDER.noEs} />
      </div>
      <h3 style={{ margin: "18px 0 4px", fontSize: 18 }}>Cómo se monta</h3>
      <ol style={{ margin: 0, paddingLeft: 22, listStyle: "decimal" }}>{APRENDER.pasos.map((x) => <li key={x} style={{ margin: "5px 0" }}>{x}</li>)}</ol>
      <div className="fila-controles"><button className="chip activo" onClick={montar}>Montar un reclamo</button></div>
      <h3 style={{ margin: "18px 0 4px", fontSize: 18 }}>Políticas en este país: cuánto tiempo hay para reclamar</h3>
      <p className="nota">Cada país y cada transportadora tiene las suyas. Estas son las que publica Effi, solo para guías creadas en Effi.</p>
      <div className="rejilla-2" style={{ marginTop: 10 }}>
        {lista.map((r) => (
          <div key={r.transportadora} className="caja" style={{ cursor: "default", fontSize: 14 }}>
            <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 6 }}>{r.transportadora}</div>
            {CASOS.filter((c) => c.id !== "sin-ingreso").map((c) => { const p = plazoDe(r, c.id); return <div key={c.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "3px 0" }}><span>{c.id === "perdida" ? "Nunca entró, quieta o perdida" : c.nombre}</span><b style={{ textAlign: "right" }}>{p ? plazoTxt(p) : c.id === "flete" ? "No lo reconoce" : "Sin plazo publicado"}</b></div>; })}
            <p style={{ marginTop: 8 }}>{r.paga}{r.extra ? ` ${r.extra}` : ""}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Zonas({ pais }: { pais: PaisEffi }) {
  return (
    <div>
      <p className="nota">Cartelera de Effi de junio de 2026, con los envíos de todos sus clientes.</p>
      <div className="rejilla-2" style={{ marginTop: 10 }}>
        {ZONAS[pais]?.map((x) => (
          <div key={x.transportadora} className="caja" style={{ cursor: "default", fontSize: 14 }}>
            <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 6 }}>{x.transportadora}</div>
            <div><b style={{ color: VERDE }}>Le va mejor en:</b> {x.mejor}</div>
            <div><b style={{ color: AMARILLO }}>Le va peor en:</b> {x.peor}</div>
            <div><b>Cambio de dirección:</b> {x.cambio}</div>
            <div><b>Oficinas para retirar:</b> {x.oficinas.toLocaleString("es-CO")}</div>
            <div><b>Dañados o perdidos:</b> {x.danos}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const VISTAS = [["avisos", "Novedades de hoy"], ["aprender", "Aprender qué es un PQR"], ["reclamos", "Montar un reclamo (PQR)"], ["zonas", "Zonas y oficinas"]] as const;

/** Lo que Effi publica de un país: avisos al día, reclamos y zonas. */
export function PanelEffi({ pais }: { pais: PaisEffi }) {
  const [vista, setVista] = useState<(typeof VISTAS)[number][0]>("avisos");
  return (
    <div className="panel" style={{ marginTop: 12 }} id="effi">
      <h2>Novedades y reclamos con Effi</h2>
      <div className="fila-controles" style={{ marginBottom: 10 }}>{VISTAS.filter(([v]) => v !== "zonas" || ZONAS[pais]).map(([v, t]) => <button key={v} className={`chip ${v === vista ? "activo" : ""}`} aria-pressed={v === vista} onClick={() => setVista(v)}>{t}</button>)}</div>
      {vista === "avisos" ? <Avisos pais={pais} /> : vista === "aprender" ? <Aprender pais={pais} montar={() => setVista("reclamos")} /> : vista === "reclamos" ? <Reclamos pais={pais} /> : <Zonas pais={pais} />}
    </div>
  );
}
