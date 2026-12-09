# Ruteo automático de pedidos Colombia: Mastershop (Swayp) o Effi

Regla del dueño (8 dic 2026):

| Pedido | Va a | Tiempo al cliente |
|---|---|---|
| Dice **oficina** (retiro en oficina) | **Effi** | 3 a 5 días hábiles |
| Producto **Unmerco** y la ciudad tiene bodega Unmerco | **Mastershop**, sale por **Swayp** | 1 a 2 días hábiles |
| Producto Unmerco y la ciudad **no** tiene bodega Unmerco | **Effi** | 3 a 5 días hábiles |
| Producto de otro proveedor, o carrito mezclado | **Revisión del dueño** (no se mueve solo) | 3 a 5 días hábiles |

- "Oficina" cuenta si está en una etiqueta del pedido, en la nota, o en la dirección como "retiro/recoge en oficina". "Oficina 302" en una dirección no cuenta.
- "Unmerco" cuenta si el pedido tiene la etiqueta UNMERCO, el proveedor del producto dice Unmerco, o el producto está en la tabla `productos_unmerco`.
- Ciudades con bodega: 98 municipios de las 44 bodegas que trae la ficha de Colombia (`fichas/colombia/ciudades_colombia.csv`). Si la ciudad no está, el pedido va a Effi (regla segura).

## Piezas

- `supabase/functions/rutear-pedido/` · función de Supabase. Recibe el pedido (webhook de Shopify tal cual, o JSON simple desde Grok Bot), decide y guarda la decisión en `rutas_pedidos`.
  - Sin `?ejecutar=1` solo decide (modo prueba, no crea nada).
  - Con `?ejecutar=1` crea el pedido en Mastershop (`POST /api/orders`) cuando toca Mastershop.
  - Pide `?clave=` igual al secreto `RUTEO_CLAVE`.
- `supabase/rutas-pedidos.sql` · tablas `rutas_pedidos` y `productos_unmerco`.
- `prueba.test.ts` · 13 casos: `node --experimental-strip-types supabase/functions/rutear-pedido/prueba.test.ts`

## Límites que hay hoy (no se inventan)

1. **Swayp no se puede elegir por la API de Mastershop.** El pedido entra a Mastershop por API, pero la transportadora se asigna dentro de Mastershop al generar la guía (o con su regla de transportadora por defecto). El pedido lleva la etiqueta `swayp` para que el equipo la vea.
2. **Effi:** su API sí permite crear registros (POST), pero no tenemos todavía la ficha exacta del servicio de Logística/Ventas para crear la guía. Por ahora los pedidos de Effi quedan en `rutas_pedidos` con estado `pendiente_effi` como lista de trabajo.
3. Para subir solo a Mastershop hace falta el **id de Mastershop de cada producto Unmerco** en `productos_unmerco`. Si falta, el pedido queda en `revisar` con el nombre del producto que falta.
