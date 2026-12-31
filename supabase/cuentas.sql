-- VALESTORETEAM · cuentas de prueba para otras personas
-- Ejecutar una vez en vale-logistica. No borra ni cambia nada de lo que ya existe.
--
-- Los datos de cada persona van en tablas aparte de los pedidos de VALESTORETEAM.
-- Nadie las lee con la llave pública: solo el servidor del tablero, con la llave de servicio.

begin;

create table if not exists public.cuentas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  clave_sha text not null unique,          -- huella de la clave personal; la clave no se guarda
  activa boolean not null default true,
  creada_en timestamptz not null default now(),
  ultimo_ingreso timestamptz
);

create table if not exists public.cuenta_conexiones (
  id uuid primary key default gen_random_uuid(),
  cuenta_id uuid not null references public.cuentas(id) on delete cascade,
  plataforma text not null,
  pais text not null,
  tipo text not null check (tipo in ('llave', 'aviso')),
  secreto text not null,                   -- llave de la plataforma o enlace de avisos, cifrado por el servidor
  enlace_sha text unique,                  -- huella del enlace, para saber de quién es cada aviso
  creada_en timestamptz not null default now(),
  revisada_en timestamptz,                 -- última lectura o último aviso
  error text,
  unique (cuenta_id, plataforma, pais)
);

-- Una fila por guía, sin datos del cliente: solo el número, el día y cómo terminó.
create table if not exists public.cuenta_guias (
  cuenta_id uuid not null references public.cuentas(id) on delete cascade,
  plataforma text not null,
  pais text not null,
  pedido text not null,
  fecha date not null,
  estado text not null check (estado in ('abierta', 'entregada', 'devuelta', 'anulada', 'sin_despachar')),
  actualizada_en timestamptz not null default now(),
  primary key (cuenta_id, plataforma, pais, pedido)
);

alter table public.cuentas enable row level security;
alter table public.cuenta_conexiones enable row level security;
alter table public.cuenta_guias enable row level security;
revoke all on public.cuentas, public.cuenta_conexiones, public.cuenta_guias from anon, authenticated;
grant all on public.cuentas, public.cuenta_conexiones, public.cuenta_guias to service_role;

-- Guarda guías. Sin fecha conserva la que tenía (o pone hoy), y un aviso atrasado no reabre una guía cerrada.
create or replace function public.anotar_guias(p_cuenta uuid, p_plataforma text, p_pais text, p_filas jsonb)
returns void language sql set search_path = '' as $$
  insert into public.cuenta_guias as g (cuenta_id, plataforma, pais, pedido, fecha, estado)
  select p_cuenta, p_plataforma, p_pais, f.pedido,
         coalesce(f.fecha, (now() at time zone 'America/Bogota')::date), f.estado
  from jsonb_to_recordset(p_filas) as f(pedido text, fecha date, estado text)
  on conflict (cuenta_id, plataforma, pais, pedido) do update set
    fecha = coalesce((select x.fecha from jsonb_to_recordset(p_filas) as x(pedido text, fecha date) where x.pedido = excluded.pedido limit 1), g.fecha),
    estado = case when g.estado in ('entregada', 'devuelta') and excluded.estado in ('abierta', 'sin_despachar') then g.estado else excluded.estado end,
    actualizada_en = now();
$$;

create or replace function public.resumen_cuenta(p_cuenta uuid)
returns table (mes text, pais text, plataforma text, despachadas bigint, entregadas bigint, devueltas bigint)
language sql stable set search_path = '' as $$
  select to_char(g.fecha, 'YYYY-MM'), g.pais, g.plataforma, count(*),
         count(*) filter (where g.estado = 'entregada'), count(*) filter (where g.estado = 'devuelta')
  from public.cuenta_guias g
  where g.cuenta_id = p_cuenta and g.estado in ('abierta', 'entregada', 'devuelta')
  group by 1, 2, 3;
$$;

revoke all on function public.anotar_guias(uuid, text, text, jsonb), public.resumen_cuenta(uuid) from public, anon, authenticated;
grant execute on function public.anotar_guias(uuid, text, text, jsonb), public.resumen_cuenta(uuid) to service_role;

commit;
