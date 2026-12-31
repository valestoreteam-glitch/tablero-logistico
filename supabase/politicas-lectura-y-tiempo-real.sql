-- VALESTORETEAM · tablero logístico
-- Políticas de SOLO LECTURA y publicación en tiempo real.
-- Ejecutar en el proyecto vale-logistica (SQL editor de la base).
-- No borra datos. No toca los secretos de fuentes_conexion.
--
-- NO volver a ejecutar si ya se aplicó cerrar-lectura-publica.sql: reabre la lectura pública.
--
-- ADVERTENCIA: con estas políticas, quien tenga la clave pública
-- (va dentro de la página) puede leer pedidos, guías, novedades,
-- cierres y recaudo. Si el tablero queda en internet abierto,
-- proteja la dirección con contraseña del alojamiento.

-- 1. Permiso de lectura para la clave pública (anon) y para usuarios autenticados.
grant usage on schema public to anon, authenticated;

grant select on public.metas to anon, authenticated;
grant select on public.pedidos to anon, authenticated;
grant select on public.guias to anon, authenticated;
grant select on public.novedades to anon, authenticated;
grant select on public.entregas_devoluciones to anon, authenticated;
grant select on public.recaudo to anon, authenticated;
grant select on public.resumen_transportadoras to anon, authenticated;
grant select on public.semaforo_ciudades to anon, authenticated;
grant select on public.despacho_diario to anon, authenticated;
grant select on public.unmerco_paises to anon, authenticated;
grant select on public.unmerco_bodegas to anon, authenticated;
grant select on public.paises to anon, authenticated;
grant select on public.indicadores_diarios to anon, authenticated;

-- NO conceder public.fuentes_conexion: ahí están los secretos de aviso.
-- NO conceder public.avisos_entrantes: el cuerpo del aviso puede traer datos de clientes.
-- El tablero no necesita esas dos tablas para recalcular indicadores.

-- 2. Políticas de solo lectura. La seguridad por filas ya está activa.
do $$
declare t text;
begin
  foreach t in array array[
    'metas','pedidos','guias','novedades','entregas_devoluciones','recaudo',
    'resumen_transportadoras','semaforo_ciudades','despacho_diario',
    'unmerco_paises','unmerco_bodegas','paises'
  ]
  loop
    execute format('drop policy if exists lectura_publica on public.%I', t);
    execute format(
      'create policy lectura_publica on public.%I for select to anon, authenticated using (true)',
      t
    );
  end loop;
end $$;

-- La vista de indicadores hereda la lectura de despacho_diario
-- porque fue creada con security_invoker.

-- 3. Tiempo real: el tablero escucha estas tablas y recalcula sin recargar.
do $$
declare t text;
begin
  foreach t in array array[
    'pedidos','guias','novedades','entregas_devoluciones','recaudo','despacho_diario'
  ]
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception
      when duplicate_object then null;
    end;
    execute format('alter table public.%I replica identity full', t);
  end loop;
end $$;

-- 4. Comprobación (debe devolver filas, no un arreglo vacío):
-- select count(*) from public.paises;
-- select count(*) from public.metas;
-- select count(*) from public.semaforo_ciudades;
