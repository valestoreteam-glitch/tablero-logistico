-- VALESTORETEAM · tablero logístico
-- Historial de movimientos: una fila por cada cambio de estado de un pedido o de su guía,
-- tal como lo avisa cada plataforma (Mastershop, DroPanas, Drop). No guarda datos del cliente.
-- Ejecutar en vale-logistica. No borra nada.

create table if not exists public.movimientos_guia (
  id bigint generated always as identity primary key,
  plataforma text not null,
  pais text,
  pedido_id bigint,
  pedido_externo text,
  numero_guia text,
  transportadora text,
  ciudad text,
  estado text not null,            -- estado del tablero: recibido, confirmado, creada, en_transito, con_novedad, entregada, devuelta, cancelada
  estado_original text,            -- el texto tal cual lo manda la plataforma ("En reparto", "Pedido con Novedad"...)
  evento text,                     -- nombre del aviso ("order.status_changed", "Cambio de Estado del Pedido"...)
  detalle text,                    -- motivo de novedad u otra nota corta, sin datos personales
  ocurrio timestamptz not null default now(),
  recibido timestamptz not null default now(),
  huella text not null unique      -- evita guardar dos veces el mismo aviso
);

create index if not exists movimientos_guia_ocurrio on public.movimientos_guia (ocurrio desc);
create index if not exists movimientos_guia_guia on public.movimientos_guia (numero_guia);
create index if not exists movimientos_guia_pedido on public.movimientos_guia (plataforma, pedido_id);

alter table public.movimientos_guia enable row level security;
grant select on public.movimientos_guia to anon, authenticated;
drop policy if exists lectura_publica on public.movimientos_guia;
create policy lectura_publica on public.movimientos_guia for select to anon, authenticated using (true);

do $$ begin
  alter publication supabase_realtime add table public.movimientos_guia;
exception when duplicate_object then null; end $$;
