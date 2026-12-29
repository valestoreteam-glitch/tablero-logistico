import { NextResponse, type NextRequest } from "next/server";
import base from "@/data/cobertura-agentes.json";
import dropi from "@/data/dropi-cobertura.json";
import { TILES, TRANSPORTADORAS_CR } from "@/lib/cobertura";
import { COMUNAS_CL, CONDICIONES_CL, tiempoBlueCL, colorEntregaCL, entregaCL, FUENTE_SEMAFORO_CL, lineaCL, TRANSPORTADORAS_CL } from "@/lib/chile";
import { sinTilde } from "@/lib/formato";

type Resultado = { titulo: string; sub: string; transportadora: string; datos: [string, string][]; tono: "ok" | "medio" | "no" | "info" };

type BaseDropi = { pais: string; transportadoras: string[]; recaudo: string; fuente: string; ciudades: string[][] };
const DROPI = dropi.paises as Record<string, BaseDropi>;
const TRAYECTOS = dropi.leyenda as Record<string, string>;
const CODIGOS: Record<string, string> = { CO: "Colombia", GT: "Guatemala", HN: "Honduras", NI: "Nicaragua", PE: "Perú", CR: "Costa Rica", CL: "Chile",
  ...Object.fromEntries(Object.entries(DROPI).map(([k, v]) => [k, v.pais])) };
const MAX = 60;

function contiene(txt: string, q: string) {
  return sinTilde(txt).includes(q);
}

function tonoCobertura(c: string): Resultado["tono"] {
  const s = sinTilde(c);
  if (s.includes("sin cobertura") || s === "no") return "no";
  if (s.includes("punto") || s.includes("prueba") || s.includes("especial")) return "medio";
  return "ok";
}

export function GET(req: NextRequest) {
  const codigo = (req.nextUrl.searchParams.get("pais") ?? "").toUpperCase();
  const q = sinTilde((req.nextUrl.searchParams.get("q") ?? "").trim());
  if (!CODIGOS[codigo]) return NextResponse.json({ pais: null, total: 0, resultados: [], nota: "Este país todavía no tiene base de cobertura cargada: todo destino queda en VALIDACIÓN PENDIENTE." });
  if (q.length < 2) return NextResponse.json({ pais: CODIGOS[codigo], total: 0, resultados: [], nota: "Escriba al menos 2 letras del municipio, poblado o ciudad." });

  const res: Resultado[] = [];
  if (codigo === "CO") {
    for (const f of base.colombia) {
      const [ciudad, sem, dev, pago, ruteo, menor, bodega, corte, tUnm, tOtro, ofi] = f as string[];
      if (!contiene(ciudad, q)) continue;
      res.push({
        titulo: ciudad,
        sub: `Semáforo ${sem || "sin dato"}${dev ? ` · ${dev.replace(".", ",")} % de devolución` : ""}`,
        transportadora: ruteo || "Sin ruteo",
        tono: sem === "verde" ? "ok" : sem === "amarillo" ? "medio" : sem === "rojo" ? "no" : "info",
        datos: [
          ["Forma de pago", pago || "sin dato"],
          ["Ruteo recomendado", ruteo || "sin dato"],
          ["Menor devolución", menor || "sin dato"],
          ["Bodega Unmerco", bodega || "no tiene"],
          ["Corte de la bodega", corte || "sin corte"],
          ["Entrega producto Unmerco", tUnm || "sin dato"],
          ["Entrega otro proveedor", tOtro || "sin dato"],
          ["Oficinas para retiro", ofi || "sin dato"],
        ],
      });
    }
  } else if (codigo === "CL") {
    for (const c of COMUNAS_CL) {
      if (!contiene(`${c.comuna} ${c.region}`, q)) continue;
      const llegan = TRANSPORTADORAS_CL.filter((_, i) => c.cobertura[i] !== "N");
      const color = colorEntregaCL(entregaCL(c, "Todas"));
      res.push({
        titulo: c.comuna,
        sub: `Región: ${c.region}`,
        transportadora: llegan.length ? llegan.join(", ") : "Sin cobertura",
        tono: !llegan.length ? "no" : color === "verde" ? "ok" : color === "pendiente" ? "info" : color === "amarillo" ? "medio" : "no",
        datos: [
          ...TRANSPORTADORAS_CL.map((t, i): [string, string] => [t, c.cobertura[i] === "N" ? "no llega" : `${lineaCL(c, i)} · ${CONDICIONES_CL[t].filter((x) => /Recaudo|Hasta/.test(x)).join(" · ")}`]),
          ["Tiempo", c.cobertura[0] === "N" ? "Pendiente: confirmar en el cotizador de Dropi" : tiempoBlueCL(c.region)],
          ["Fuente", `Cobertura de Dropi Chile (2 sep 2026) y ${FUENTE_SEMAFORO_CL}`],
        ],
      });
    }
  } else if (DROPI[codigo]) {
    // Países que se operan con Dropi: catálogo oficial de ciudades del panel de Dropi.
    const b = DROPI[codigo];
    for (const [prov, ciudad, t] of b.ciudades) {
      if (!contiene(`${ciudad} ${prov}`, q)) continue;
      res.push({
        titulo: ciudad,
        sub: `Provincia de ${prov}`,
        transportadora: `Dropi · ${b.transportadoras.join(", ")}`,
        tono: t === "P" || t === "S" ? "ok" : t === "-" ? "info" : "medio",
        datos: [["Trayecto", TRAYECTOS[t] ?? t], ["Pago", b.recaudo], ["Transportadoras de Dropi en el país", b.transportadoras.join(", ")],
          ["Tiempo y transportadora exacta", "Los da el cotizador de Dropi al montar la guía"], ["Fuente", b.fuente]],
      });
    }
  } else if (codigo === "CR") {
    for (const t of TILES["Costa Rica"]) {
      if (!contiene(`${t.nombre} ${t.dep}`, q)) continue;
      const tiempos: [string, string][] = TRANSPORTADORAS_CR.map((n, j) => {
        const x = t.tiempos?.[j];
        return [n, x ? `${x[0].toFixed(1).replace(".", ",")} días promedio (${x[1].toLocaleString("es-CO")} entregas)` : "sin entregas en el período"];
      });
      res.push({ titulo: `${t.nombre} (cantón)`, sub: `Provincia de ${t.dep}`, transportadora: "Moovin y WYN cubren todos los distritos válidos", tono: "ok", datos: [...t.lineas, ...tiempos] });
    }
  } else {
    const filas = (base.filas as Record<string, string[][]>)[codigo] ?? [];
    for (const f of filas) {
      const [dep, mun, loc, tr, cob, eta, dias, hub, notas] = f;
      if (!contiene(`${mun} ${loc} ${dep}`, q)) continue;
      const datos: [string, string][] = [["Cobertura", cob || "sin dato"]];
      if (eta) datos.push(["Tiempo (ETA)", eta]);
      if (dias) datos.push(["Días de visita", dias]);
      if (hub) datos.push(["Hub", hub]);
      if (notas) datos.push(["Condiciones", notas]);
      res.push({ titulo: loc || mun, sub: `${mun}${dep ? `, ${dep}` : ""}`, transportadora: tr, tono: tonoCobertura(cob), datos });
      if (res.length >= MAX * 4) break;
    }
    const ag = (base.agencias as Record<string, string[][]>)[codigo] ?? [];
    for (const f of ag) {
      const [dep, prov, dist, tr, agencia, dir, hor] = f;
      if (!contiene(`${dep} ${prov} ${dist} ${agencia}`, q)) continue;
      res.push({ titulo: agencia, sub: [dist, prov, dep].filter(Boolean).join(", "), transportadora: `${tr} · agencia para retiro`, tono: "info", datos: [["Dirección", dir || "sin dato"], ["Horario", hor || "sin dato"]] });
    }
  }
  const total = res.length;
  return NextResponse.json({
    pais: CODIGOS[codigo],
    total,
    resultados: res.slice(0, MAX),
    nota: total === 0 ? "Sin resultados. Pruebe sin tildes o con otra forma de escribirlo. Si sigue sin aparecer: DESTINO SIN COBERTURA." : total > MAX ? `Se muestran ${MAX} de ${total}. Escriba más letras para afinar.` : "",
  });
}
