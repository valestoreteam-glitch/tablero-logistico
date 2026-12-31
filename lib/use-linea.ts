"use client";

import { useEffect, useState } from "react";
import semaforoRespaldo from "@/data/semaforo.json";
import { consultaViva } from "@/lib/consulta-viva";
import { tituloNombre } from "@/lib/formato";
import { bolsaVacia, numCampo, type Bolsa, type DespachoVivo, type EntregaVivo, type GuiaVivo, type NovedadVivo, type PedidoVivo, type RecaudoVivo } from "@/lib/medir";
import { colorDeTasa, textoAccion, textoRuteo } from "@/lib/paises";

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

type Fila = Record<string, unknown>;
type Datos = Record<"paises" | "pedidos" | "guias" | "novedades" | "entregas_devoluciones" | "recaudo" | "despacho_diario" | "semaforo_ciudades", Fila[]>;

const CANAL = "El tablero revisa la base cada 20 segundos";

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
    canal: CANAL,
    bolsa: null,
    ciudades: CIUDADES_RESPALDO,
    conteos: { pedidos: 0, guias: 0, novedades: 0, entregas: 0, recaudos: 0 },
  });

  useEffect(() => consultaViva<Datos>("/api/datos", (d) => {
    if (!d.paises.length) {
      setLinea((prev) => ({
        ...prev,
        estado: "sin_conexion",
        nota: "La base respondió vacía. Falta la llave de lectura del servidor: se muestra el respaldo del material.",
        bolsa: null,
        ciudades: CIUDADES_RESPALDO,
        conteos: { pedidos: 0, guias: 0, novedades: 0, entregas: 0, recaudos: 0 },
      }));
      return;
    }
    const { pedidos, guias, novedades, entregas_devoluciones: entregas, recaudo: recaudos, despacho_diario: despacho, semaforo_ciudades: ciudades } = d;
    const bolsa = mapBolsa({ pedidos, guias, novedades, entregas, recaudos, despacho });
    const operacion = pedidos.length + guias.length + novedades.length + entregas.length;
    setLinea({
      estado: "en_vivo",
      nota: operacion
        ? `Leyendo la base. ${pedidos.length} pedidos, ${guias.length} guías, ${novedades.length} novedades y ${entregas.length} cierres.`
        : "Conectado. Las tablas de pedidos, guías, novedades y cierres siguen vacías: los indicadores usan el respaldo hasta que entren filas.",
      canal: CANAL,
      bolsa: operacion || despacho.length || recaudos.length ? bolsa : bolsaVacia(),
      ciudades: ciudades.length >= 100 ? mapCiudades(ciudades) : CIUDADES_RESPALDO,
      conteos: { pedidos: pedidos.length, guias: guias.length, novedades: novedades.length, entregas: entregas.length, recaudos: recaudos.length },
    });
  }, () => setLinea((prev) => ({
    ...prev,
    estado: "sin_conexion",
    nota: "No se pudo leer la base. Se muestra el respaldo del material.",
    bolsa: null,
    ciudades: CIUDADES_RESPALDO,
  }))), []);

  return linea;
}

export { CIUDADES_RESPALDO };
