-- Apartar el JSON crudo de Effi (destinatario, cliente y otros datos personales)
-- de las tablas que el tablero lee.
-- NO está aplicado. Revíselo y ejecútelo usted en vale-logistica.
--
-- Qué hace, en una sola transacción:
--   1. Crea pedidos_crudo, guias_crudo y novedades_crudo, unidas por id.
--   2. Copia cada crudo que ya existe. Si la copia no cuadra, aborta y no borra nada.
--   3. Quita la columna crudo de las tres tablas públicas.
--   4. Deja las tablas nuevas sin ningún permiso para anon ni authenticated.
--      El tiempo real, con réplica completa, deja de poder enviar ese JSON.
--
-- Hágalo en el mismo momento en que actualice sincronizar_effi.py.
-- Si la sincronización corre antes del cambio del script, el insert fallará
-- porque todavía intentará escribir la columna crudo.

begin;

create table public.pedidos_crudo (
  id bigint primary key references public.pedidos(id) on delete cascade,
  crudo jsonb not null,
  actualizado_en timestamptz not null default now()
);

create table public.guias_crudo (
  id bigint primary key references public.guias(id) on delete cascade,
  crudo jsonb not null,
  actualizado_en timestamptz not null default now()
);

create table public.novedades_crudo (
  id bigint primary key references public.novedades(id) on delete cascade,
  crudo jsonb not null,
  actualizado_en timestamptz not null default now()
);

insert into public.pedidos_crudo (id, crudo)
select id, crudo from public.pedidos where crudo is not null;

insert into public.guias_crudo (id, crudo)
select id, crudo from public.guias where crudo is not null;

insert into public.novedades_crudo (id, crudo)
select id, crudo from public.novedades where crudo is not null;

do $$
declare
  faltan_pedidos int;
  faltan_guias int;
  faltan_novedades int;
begin
  select count(*) into faltan_pedidos
  from public.pedidos p
  where p.crudo is not null
    and not exists (select 1 from public.pedidos_crudo c where c.id = p.id and c.crudo = p.crudo);
  select count(*) into faltan_guias
  from public.guias g
  where g.crudo is not null
    and not exists (select 1 from public.guias_crudo c where c.id = g.id and c.crudo = g.crudo);
  select count(*) into faltan_novedades
  from public.novedades n
  where n.crudo is not null
    and not exists (select 1 from public.novedades_crudo c where c.id = n.id and c.crudo = n.crudo);
  if faltan_pedidos <> 0 or faltan_guias <> 0 or faltan_novedades <> 0 then
    raise exception 'La copia de crudo no cuadra (pedidos %, guias %, novedades %). No se borra nada.',
      faltan_pedidos, faltan_guias, faltan_novedades;
  end if;
end $$;

alter table public.pedidos drop column crudo;
alter table public.guias drop column crudo;
alter table public.novedades drop column crudo;

alter table public.pedidos_crudo enable row level security;
alter table public.guias_crudo enable row level security;
alter table public.novedades_crudo enable row level security;

revoke all on table public.pedidos_crudo from anon, authenticated;
revoke all on table public.guias_crudo from anon, authenticated;
revoke all on table public.novedades_crudo from anon, authenticated;

-- Sin políticas de lectura. anon y authenticated no ven estas tablas.
-- El rol de servicio de la sincronización sigue pudiendo escribir: en este
-- proyecto ese rol no pasa por las políticas de seguridad por filas.

commit;

-- Comprobación, después del commit:
-- select
--   (select count(*) from public.pedidos_crudo) as pedidos_crudo,
--   (select count(*) from public.guias_crudo) as guias_crudo,
--   (select count(*) from public.novedades_crudo) as novedades_crudo;
