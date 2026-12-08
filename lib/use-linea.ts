"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import semaforoRespaldo from "@/data/semaforo.json";
import { tituloNombre } from "@/lib/formato";
import { bolsaVacia, numCampo, type Bolsa, type DespachoVivo, type EntregaVivo, type GuiaVivo, type NovedadVivo, type PedidoVivo, type RecaudoVivo } from "@/lib/medir";
import { colorDeTasa, textoAccion, textoRuteo } from "@/lib/paises";

const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://mfkektmovjcbdohyjbfk.supabase.co";
const LLAVE = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "sb_publishable_QFfQYuFFd4SFWnGPueYkLA_q3iSdrex";

export type CiudadSemaforo = {
  ciudad: string;
  clave: string;
  tasa: number | null;
  color: "verde" | "amarillo" | "rojo" | "pendiente";
  ruteo: string | null;
  accion: string | null;
  dev: Record<string, number | null>;
};

export type EstadoLinea = "conectando" | "en_vivo" | "sin_conexion";

export type Linea = {
  estado: EstadoLinea;
  nota: string;
  canal: string;
  bolsa: Bolsa | null;
  ciudades: CiudadSemaforo[];
  conteos: { pedidos: number; guias: number; novedades: number; entregas: number; recaudos: number };
};

let cliente: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!cliente) {
    cliente = createClient(URL_BASE, LLAVE, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cliente;
}

/** Columnas operativas. Nunca se pide `crudo` ni un asterisco: esa columna trae datos personales y anon no puede leerla. */
const COLUMNAS: Record<string, string> = {
  paises: "pais,moneda,plataforma,estado_datos",
  pedidos: "id,pais,plataforma,proveedor,pedido_externo,fecha_pedido,departamento,ciudad,valor,moneda,estado,motivo,origen_dato",
  guias: "id,pais,plataforma,transportadora,numero_guia,pedido_externo,departamento,ciudad,fecha_creacion,fecha_estado_final,estado,flete,valor_recaudo,moneda,origen_dato",
  novedades: "id,pais,plataforma,transportadora,numero_guia,ciudad,fecha_novedad,motivo,tipo,resultado,fecha_primer_contacto,fecha_cierre,origen_dato",
  entregas_devoluciones: "id,pais,plataforma,transportadora,numero_guia,ciudad,fecha_final,resultado,dias_entrega,flete_ida,moneda,origen_dato",
  recaudo: "id,pais,plataforma,transportadora,numero_guia,valor_recaudo,moneda,fecha_entrega,fecha_pago,estado,origen_dato",
  despacho_diario: "pais,fecha,pedidos_recibidos,pedidos_confirmados,cancelados_antes_envio,guias_creadas,entregados,devoluciones,novedades_abiertas,novedades_solucionadas,novedades_retenidas,flete_ida_devoluciones,recaudo_dia,fuente",
  semaforo_ciudades: "ciudad,pais,tasa_devolucion,color,transportadora_ruteo,accion_ruteo,dev_envia,dev_servientrega,dev_coordinadora,dev_99_minutos,dev_domina,dev_interrapidisimo",
};

const TABLAS_AVISO = ["pedidos", "guias", "novedades", "entregas_devoluciones", "recaudo", "despacho_diario"] as const;

async function leer(tabla: string): Promise<Record<string, unknown>[]> {
  const columnas = COLUMNAS[tabla];
  if (!columnas) throw new Error("tabla sin columnas");
  const pagina = 1000;
  const todo: Record<string, unknown>[] = [];
  for (let desde = 0; desde < 20000; desde += pagina) {
    const { data, error } = await supabase().from(tabla).select(columnas).range(desde, desde + pagina - 1);
    if (error) throw error;
    const filas = (data ?? []) as unknown as Record<string, unknown>[];
    todo.push(...filas);
    if (filas.length < pagina) break;
  }
  return todo;
}

function txt(v: unknown): string | null {
  if (v == null || v === "") return null;
  return String(v);
}

function mapBolsa(filas: {
  pedidos: Record<string, unknown>[];
  guias: Record<string, unknown>[];
  novedades: Record<string, unknown>[];
  entregas: Record<string, unknown>[];
  recaudos: Record<string, unknown>[];
  despacho: Record<string, unknown>[];
}): Bolsa {
  const pedidos: PedidoVivo[] = filas.pedidos.map((r) => ({
    id: Number(r.id),
    pais: String(r.pais ?? ""),
    plataforma: String(r.plataforma ?? ""),
    proveedor: txt(r.proveedor),
    pedido_externo: txt(r.pedido_externo),
    fecha_pedido: txt(r.fecha_pedido),
    departamento: txt(r.departamento),
    ciudad: txt(r.ciudad),
    valor: numCampo(r.valor),
    moneda: txt(r.moneda),
    estado: String(r.estado ?? "recibido"),
    motivo: txt(r.motivo),
  }));
  const guias: GuiaVivo[] = filas.guias.map((r) => ({
    id: Number(r.id),
    pais: String(r.pais ?? ""),
    plataforma: String(r.plataforma ?? ""),
    transportadora: txt(r.transportadora),
    numero_guia: txt(r.numero_guia),
    pedido_externo: txt(r.pedido_externo),
    departamento: txt(r.departamento),
    ciudad: txt(r.ciudad),
    fecha_creacion: txt(r.fecha_creacion),
    fecha_estado_final: txt(r.fecha_estado_final),
    estado: String(r.estado ?? "creada"),
    flete: numCampo(r.flete),
    valor_recaudo: numCampo(r.valor_recaudo),
    moneda: txt(r.moneda),
  }));
  const novedades: NovedadVivo[] = filas.novedades.map((r) => ({
    id: Number(r.id),
    pais: String(r.pais ?? ""),
    plataforma: String(r.plataforma ?? ""),
    transportadora: txt(r.transportadora),
    numero_guia: txt(r.numero_guia),
    ciudad: txt(r.ciudad),
    fecha_novedad: txt(r.fecha_novedad),
    motivo: txt(r.motivo),
    tipo: txt(r.tipo),
    resultado: txt(r.resultado),
    fecha_primer_contacto: txt(r.fecha_primer_contacto),
    fecha_cierre: txt(r.fecha_cierre),
  }));
  const entregas: EntregaVivo[] = filas.entregas.map((r) => ({
    id: Number(r.id),
    pais: String(r.pais ?? ""),
    plataforma: String(r.plataforma ?? ""),
    transportadora: txt(r.transportadora),
    numero_guia: txt(r.numero_guia),
    ciudad: txt(r.ciudad),
    fecha_final: txt(r.fecha_final),
    resultado: String(r.resultado ?? ""),
    dias_entrega: numCampo(r.dias_entrega),
    flete_ida: numCampo(r.flete_ida),
    moneda: txt(r.moneda),
  }));
  const recaudos: RecaudoVivo[] = filas.recaudos.map((r) => ({
    id: Number(r.id),
    pais: String(r.pais ?? ""),
    plataforma: String(r.plataforma ?? ""),
    numero_guia: txt(r.numero_guia),
    transportadora: txt(r.transportadora),
    valor_recaudo: numCampo(r.valor_recaudo),
    moneda: txt(r.moneda),
    fecha_entrega: txt(r.fecha_entrega),
    fecha_pago: txt(r.fecha_pago),
    estado: String(r.estado ?? "pendiente"),
  }));
  const despacho: DespachoVivo[] = filas.despacho.map((r) => ({
    pais: String(r.pais ?? ""),
    fecha: String(r.fecha ?? ""),
    pedidos_recibidos: numCampo(r.pedidos_recibidos),
    pedidos_confirmados: numCampo(r.pedidos_confirmados),
    cancelados_antes_envio: numCampo(r.cancelados_antes_envio),
    guias_creadas: numCampo(r.guias_creadas),
    entregados: numCampo(r.entregados),
    devoluciones: numCampo(r.devoluciones),
    novedades_abiertas: numCampo(r.novedades_abiertas),
    novedades_solucionadas: numCampo(r.novedades_solucionadas),
    novedades_retenidas: numCampo(r.novedades_retenidas),
    flete_ida_devoluciones: numCampo(r.flete_ida_devoluciones),
    recaudo_dia: numCampo(r.recaudo_dia),
    fuente: txt(r.fuente),
  }));
  return { pedidos, guias, novedades, entregas, recaudos, despacho };
}

function mapCiudades(filas: Record<string, unknown>[]): CiudadSemaforo[] {
  return filas.map((r) => {
    const tasa = numCampo(r.tasa_devolucion);
    const ciudad = tituloNombre(String(r.ciudad ?? ""));
    return {
      ciudad,
      clave: String(r.ciudad ?? ciudad),
      tasa,
      color: colorDeTasa(tasa),
      ruteo: textoRuteo(txt(r.transportadora_ruteo)),
      accion: textoAccion(txt(r.accion_ruteo)),
      dev: {
        Envía: numCampo(r.dev_envia),
        Servientrega: numCampo(r.dev_servientrega),
        Coordinadora: numCampo(r.dev_coordinadora),
        "99 Minutos": numCampo(r.dev_99_minutos),
        Domina: numCampo(r.dev_domina),
        Interrapidísimo: numCampo(r.dev_interrapidisimo),
      },
    };
  });
}

const CIUDADES_RESPALDO: CiudadSemaforo[] = (semaforoRespaldo as CiudadSemaforo[]).map((c) => ({
  ...c,
  ruteo: textoRuteo(c.ruteo),
  accion: textoAccion(c.accion),
}));

export function useLinea(): Linea {
  const [linea, setLinea] = useState<Linea>({
    estado: "conectando",
    nota: "Revisando la base vale-logistica",
    canal: "Sin suscripción todavía",
    bolsa: null,
    ciudades: CIUDADES_RESPALDO,
    conteos: { pedidos: 0, guias: 0, novedades: 0, entregas: 0, recaudos: 0 },
  });

  useEffect(() => {
    let vivo = true;
    let turno = 0;
    const sb = supabase();

    async function cargar() {
      const mio = ++turno;
      try {
        const probe = await sb.from("paises").select("pais", { count: "exact", head: true });
        if (probe.error) throw probe.error;
        if (!probe.count) {
          if (!vivo || mio !== turno) return;
          setLinea((prev) => ({
            ...prev,
            estado: "sin_conexion",
            nota: "La base respondió vacía. Faltan las políticas de solo lectura: se muestra el respaldo del material.",
            bolsa: null,
            ciudades: CIUDADES_RESPALDO,
            conteos: { pedidos: 0, guias: 0, novedades: 0, entregas: 0, recaudos: 0 },
          }));
          return;
        }
        const [pedidos, guias, novedades, entregas, recaudos, despacho, ciudades] = await Promise.all([
          leer("pedidos"),
          leer("guias"),
          leer("novedades"),
          leer("entregas_devoluciones"),
          leer("recaudo"),
          leer("despacho_diario"),
          leer("semaforo_ciudades"),
        ]);
        if (!vivo || mio !== turno) return;
        const bolsa = mapBolsa({ pedidos, guias, novedades, entregas, recaudos, despacho });
        const operacion = pedidos.length + guias.length + novedades.length + entregas.length;
        setLinea({
          estado: "en_vivo",
          nota: operacion
            ? `Leyendo la base. ${pedidos.length} pedidos, ${guias.length} guías, ${novedades.length} novedades y ${entregas.length} cierres.`
            : "Conectado. Las tablas de pedidos, guías, novedades y cierres siguen vacías: los indicadores usan el respaldo hasta que entren filas.",
          canal: "Suscripción activa",
          bolsa: operacion || despacho.length || recaudos.length ? bolsa : bolsaVacia(),
          ciudades: ciudades.length >= 100 ? mapCiudades(ciudades) : CIUDADES_RESPALDO,
          conteos: { pedidos: pedidos.length, guias: guias.length, novedades: novedades.length, entregas: entregas.length, recaudos: recaudos.length },
        });
      } catch {
        if (!vivo || mio !== turno) return;
        setLinea((prev) => ({
          ...prev,
          estado: "sin_conexion",
          nota: "No se pudo leer la base. Se muestra el respaldo del material.",
          bolsa: null,
          ciudades: CIUDADES_RESPALDO,
        }));
      }
    }

    void cargar();
    const reloj = window.setInterval(() => void cargar(), 20000);
    let espera = 0;
    const senal = () => {
      window.clearTimeout(espera);
      espera = window.setTimeout(() => void cargar(), 600);
    };
    let canal = sb.channel("tablero-logistico");
    for (const tabla of TABLAS_AVISO) {
      canal = canal.on("postgres_changes", { event: "*", schema: "public", table: tabla }, senal);
    }
    canal.subscribe((estado) => {
        if (!vivo) return;
        if (estado === "SUBSCRIBED") {
          setLinea((prev) => ({
            ...prev,
            canal: prev.estado === "en_vivo"
              ? "Avisos en tiempo real activos"
              : "El canal respondió, pero sin políticas de lectura no llegan filas.",
          }));
        } else if (estado === "CHANNEL_ERROR" || estado === "TIMED_OUT" || estado === "CLOSED") {
          setLinea((prev) => ({ ...prev, canal: "Sin avisos en tiempo real: el tablero vuelve a leer la base cada 20 segundos" }));
        }
      });

    return () => {
      vivo = false;
      window.clearInterval(reloj);
      window.clearTimeout(espera);
      void sb.removeChannel(canal);
    };
  }, []);

  return linea;
}

export { CIUDADES_RESPALDO };
