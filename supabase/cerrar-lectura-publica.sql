-- VALESTORETEAM · tablero logístico
-- Cierra la lectura pública de vale-logistica: con la llave pública ya no se puede leer ni escribir ninguna tabla.
-- No borra datos. Las sincronizaciones y los avisos siguen igual, porque usan la llave de servicio.
--
-- ANTES de ejecutarlo: el tablero publicado debe leer por el servidor y Vercel debe tener SUPABASE_SERVICE_KEY.
-- Si no, el tablero queda sin datos en vivo.
--
-- Para deshacerlo: politicas-lectura-y-tiempo-real.sql y movimientos-guia.sql vuelven a abrir la lectura.

begin;

revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

do $$
declare p record;
begin
  for p in
    select tablename from pg_policies where schemaname = 'public' and policyname = 'lectura_publica'
  loop
    execute format('drop policy lectura_publica on public.%I', p.tablename);
  end loop;
end $$;

commit;

-- Comprobación: debe devolver cero filas.
-- select table_name, grantee, privilege_type from information_schema.role_table_grants
-- where table_schema = 'public' and grantee in ('anon', 'authenticated');
