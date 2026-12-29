-- VALESTORETEAM · tablero logístico
-- Avisos: novedades que publican las plataformas (vías, clima, feriados, fallas).
-- Ejecutar una vez en el proyecto vale-logistica (SQL editor de la base).
-- No borra ni cambia nada de lo que ya existe. Se puede ejecutar de nuevo sin problema.
--
-- La tabla y las fotos quedan CERRADAS para la clave pública: solo las lee y
-- escribe el servidor del tablero, que ya está detrás de la clave del equipo.

create table if not exists public.avisos (
  id uuid primary key default gen_random_uuid(),
  pais text not null,
  plataforma text not null default 'Dropi',
  transportadora text,
  titulo text not null check (char_length(titulo) between 1 and 140),
  texto text check (char_length(texto) <= 6000),
  fotos text[] not null default '{}',
  hasta date,
  archivado boolean not null default false,
  creado_en timestamptz not null default now()
);

create index if not exists avisos_creado_en on public.avisos (creado_en desc);

alter table public.avisos enable row level security;
revoke all on public.avisos from anon, authenticated;
grant select, insert, update on public.avisos to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avisos', 'avisos', false, 3145728, array['image/jpeg'])
on conflict (id) do nothing;
