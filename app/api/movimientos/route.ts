import { leerTabla, responder, sinBase } from "@/lib/base-servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLUMNAS = "id,plataforma,pais,pedido_externo,numero_guia,transportadora,ciudad,estado,estado_original,detalle,ocurrio";

export async function GET(req: Request) {
  try {
    return responder(req, await leerTabla("movimientos_guia", COLUMNAS, "ocurrio.desc,id.desc", 500));
  } catch (e) {
    return sinBase(e);
  }
}
