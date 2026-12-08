// Guarda cada cambio de estado en public.movimientos_guia (historial que el tablero muestra en vivo).
// Nunca guarda datos del cliente: solo plataforma, país, pedido, guía, transportadora, ciudad y estado.
export type Movimiento = {
  plataforma: string; pais?: string | null; pedido_id?: number | null; pedido_externo?: string | null;
  numero_guia?: string | null; transportadora?: string | null; ciudad?: string | null;
  estado: string; estado_original?: string | null; evento?: string | null; detalle?: string | null; ocurrio?: string | null;
};

export async function registrarMovimiento(m: Movimiento) {
  const url = Deno.env.get("SUPABASE_URL")!, sk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const ocurrio = m.ocurrio && !isNaN(Date.parse(m.ocurrio)) ? new Date(m.ocurrio).toISOString() : new Date().toISOString();
  const huella = [m.plataforma, m.pedido_id ?? m.pedido_externo ?? "", m.numero_guia ?? "", m.estado, m.estado_original ?? "", m.evento ?? "", ocurrio.slice(0, 16)].join("|");
  const fila = { ...m, detalle: m.detalle ? String(m.detalle).slice(0, 200) : null, ocurrio, huella };
  try {
    const r = await fetch(`${url}/rest/v1/movimientos_guia?on_conflict=huella`, {
      method: "POST",
      headers: { apikey: sk, Authorization: `Bearer ${sk}`, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify([fila]),
    });
    if (!r.ok) console.error("movimientos_guia", r.status, (await r.text()).slice(0, 200));
  } catch (e) { console.error("movimientos_guia", String((e as Error).message)); }
}
