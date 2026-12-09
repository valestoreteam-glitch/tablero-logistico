-- Ruteo automático de pedidos de Colombia (Mastershop/Swayp o Effi). Correr una vez en el SQL Editor de vale-logistica.

-- 1. Productos de Unmerco: cómo se llaman en la tienda y su id en Mastershop (para subirlos solos).
create table if not exists public.productos_unmerco (
  sku          text,
  nombre       text not null,            -- nombre tal como sale en el pedido
  id_producto  bigint not null,          -- id del producto en Mastershop
  id_variante  bigint,
  creado       timestamptz default now(),
  unique (nombre)
);

-- 2. Una fila por pedido con la decisión y lo que pasó.
create table if not exists public.rutas_pedidos (
  pedido_externo  text primary key,
  ciudad          text,
  destino         text not null,         -- mastershop | effi | revisar | fuera_de_alcance
  motivo          text,
  transportadora  text,
  bodega          text,
  tiempo_entrega  text,
  estado          text,                  -- decidido | creado_mastershop | error_mastershop | pendiente_effi | revisar
  detalle         text,
  id_mastershop   text,
  actualizado     timestamptz default now()
);

-- Solo la función (service role) escribe. Nadie de afuera lee datos de pedidos.
alter table public.productos_unmerco enable row level security;
alter table public.rutas_pedidos   enable row level security;
