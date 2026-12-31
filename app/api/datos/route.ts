import { leerTabla, responder, sinBase } from "@/lib/base-servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Columnas operativas y orden fijo. Nunca se pide `crudo` ni un asterisco: esa columna trae datos personales. */
const TABLAS: Record<string, [columnas: string, orden: string]> = {
  paises: ["pais", "pais"],
  pedidos: ["id,pais,plataforma,proveedor,pedido_externo,fecha_pedido,departamento,ciudad,valor,moneda,estado,motivo,origen_dato", "id"],
  guias: ["id,pais,plataforma,transportadora,numero_guia,pedido_externo,departamento,ciudad,fecha_creacion,fecha_estado_final,estado,flete,valor_recaudo,moneda,origen_dato", "id"],
  novedades: ["id,pais,plataforma,transportadora,numero_guia,ciudad,fecha_novedad,motivo,tipo,resultado,fecha_primer_contacto,fecha_cierre,origen_dato", "id"],
  entregas_devoluciones: ["id,pais,plataforma,transportadora,numero_guia,ciudad,fecha_final,resultado,dias_entrega,flete_ida,moneda,origen_dato", "id"],
  recaudo: ["id,pais,plataforma,transportadora,numero_guia,valor_recaudo,moneda,fecha_entrega,fecha_pago,estado,origen_dato", "id"],
  despacho_diario: ["pais,fecha,pedidos_recibidos,pedidos_confirmados,cancelados_antes_envio,guias_creadas,entregados,devoluciones,novedades_abiertas,novedades_solucionadas,novedades_retenidas,flete_ida_devoluciones,recaudo_dia,fuente", "fecha,pais"],
  semaforo_ciudades: ["ciudad,pais,tasa_devolucion,color,transportadora_ruteo,accion_ruteo,dev_envia,dev_servientrega,dev_coordinadora,dev_99_minutos,dev_domina,dev_interrapidisimo", "ciudad,pais"],
};

export async function GET(req: Request) {
  try {
    const partes = await Promise.all(
      Object.entries(TABLAS).map(async ([tabla, [columnas, orden]]) => `"${tabla}":${await leerTabla(tabla, columnas, orden)}`),
    );
    return responder(req, `{${partes.join(",")}}`);
  } catch (e) {
    return sinBase(e);
  }
}
