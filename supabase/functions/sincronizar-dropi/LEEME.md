# Dropi (Ecuador, Chile, Colombia) en el tablero

Dropi tiene una plataforma y una API separadas por país (`app.dropi.ec` / `api.dropi.ec`, `app.dropi.cl` / `api.dropi.cl`, `app.dropi.co` / `api.dropi.co`…). Todo entra a vale-logistica con `plataforma = 'dropi'` y el país correspondiente. El tablero ya escucha esas tablas en tiempo real, y cada cambio de estado queda en `movimientos_guia` ("Movimientos de guías").

- `sincronizar-dropi`: lee las órdenes de cada país con token guardado y las copia a `pedidos`, `guias`, `novedades` y `entregas_devoluciones`. Cada 30 minutos por pg_cron repasa los últimos 15 días. `?dias=3650` trae todo el histórico. `?pais=EC` o `?pais=CL` hace un solo país. `?prueba=1` prueba la conexión y muestra los campos reales de una orden.
- `aviso-dropi`: recibe el aviso (webhook) de Dropi al instante. No confía en el contenido: con el número de orden vuelve a pedir la orden a la API de Dropi y guarda lo que diga Dropi.

## Lo que ofrece Dropi (documentación oficial, revisada el 8 dic 2026)

Swagger: `https://api.dropi.co/integrations/documentation` (el mismo para cada país, cambiando el dominio).

- Token: se genera al crear una integración en **Mis Integraciones › Agregar** del panel de cada país. Va en la cabecera `dropi-integration-key`. Generar otro invalida el anterior.
- Órdenes: `GET /integrations/orders/myorders?page=&per_page=` (máximo 100, filtro `status`), `GET /integrations/orders/myorders/{id}`, `GET /integrations/orders/myorderbyguide/{guia}`.
- Catálogos: `/integrations/department/all/with-cities`, `/integrations/city/coverage/v2`, `/integrations/distribution_companies`, cotización `orders/cotizaEnvioTransportadoraV2`.
- Webhook: la tienda de integración tiene un campo `webhook` y la opción `update_shipping_guide`; Dropi no publica el formato del aviso, por eso `aviso-dropi` solo toma el número de orden o de guía.
- Si hay demasiadas consultas, Dropi responde 429 con `Retry-After`: la función espera y reintenta.

## Estados de Dropi → estados del tablero

| Dropi | Tablero |
|---|---|
| PENDIENTE, PENDIENTE CONFIRMACION | pedido recibido (sin guía) |
| GUIA_GENERADA, PREPARADO PARA TRANSPORTADORA, EN BODEGA DROPI, RECOGIDO/RECIBIDO POR DROPI | creada |
| ENTREGADO A TRANSPORTADORA, EN TRANSITO, EN REPARTO, NOVEDAD SOLUCIONADA y los de transportadora | en_transito |
| NOVEDAD, INTENTO DE ENTREGA, REAGENDADO, RECLAMAR EN OFICINA, SINIESTRO | con_novedad (abre una novedad) |
| ENTREGADO, ENTREGA EXITOSA | entregada (cierra la novedad como solucionada) |
| DEVOLUCION, DEVOLUCION EN TRANSITO, INDEMNIZADA, FINALIZADO POR RETENCION, PROCESO FINALIZADO | devuelta |
| CANCELADO, RECHAZADO, GUIA_ANULADA | cancelada |

El texto original de Dropi siempre queda en `guias.estado_origen` y en `movimientos_guia.estado_original`.

## Números de pedido

`effi_id` = prefijo del país + número de orden de Dropi (Ecuador 200000000, Chile 300000000, Colombia 400000000, Perú 500000000), para que la orden 5120 de Ecuador no pise la 5120 de Chile. El número legible queda en `pedido_externo` como `DROPI-EC-5120`.

## Pasos (una sola vez por país)

1. Publicar `sincronizar-dropi` y `aviso-dropi` (las dos con "Verify JWT" apagado; `sincronizar-dropi` solo lee de Dropi y escribe en la base).
2. En Dropi del país › Mis Integraciones › Agregar: nombre "Tablero logistico", tipo WOOCOMERCE, URL del tablero › Guardar. Dropi muestra el token: **Copiar**.
3. En Supabase › Edge Functions › Secrets: guardarlo como `DROPI_EC_TOKEN` (Chile `DROPI_CL_TOKEN`, Colombia `DROPI_CO_TOKEN`).
4. Llamar `sincronizar-dropi?pais=EC&prueba=1` y luego `?pais=EC&dias=3650` para traer todo el histórico.
5. Programar `sincronizar-dropi` cada 30 minutos con pg_cron (ver `supabase/dropi-cron.sql`).
6. Cuando Dropi muestre el campo Webhook en la integración: `https://<proyecto>.supabase.co/functions/v1/aviso-dropi?pais=EC`.

## Cobertura

`data/dropi-cobertura.json` (generado con `scripts/generar-cobertura-dropi.py`) lleva el catálogo de ciudades de Dropi por país para el buscador de cobertura de `/agentes/<pais>`. Ecuador: 869 ciudades en 24 provincias, transportadoras Laarcourier, Servientrega, Veloces, Gintracom, Urbano y Rocket.

## Qué no guarda

Nombre, teléfono, documento, correo ni dirección del cliente. El historial de avisos (`avisos_entrantes`) los quita antes de guardar.
