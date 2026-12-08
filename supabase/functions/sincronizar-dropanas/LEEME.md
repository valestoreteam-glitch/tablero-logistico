# DroPanas (Venezuela) en tiempo real

Dos funciones de Supabase escriben los pedidos de DroPanas en `pedidos`, `guias` y `entregas_devoluciones` de vale-logistica (`plataforma = 'dropanas'`, `pais = 'Venezuela'`, montos en dólares). El tablero ya escucha esas tablas en tiempo real, así que cambia solo.

- `aviso-dropanas`: recibe al instante cada aviso de DroPanas (pedido creado, cambio de estado, guía generada, entregado, novedad), comprueba la firma y actualiza ese pedido en segundos.
- `sincronizar-dropanas`: cada 30 minutos repasa los últimos 7 días, por si algún aviso se perdió. `?dias=120` hace la carga inicial y `?prueba=1` prueba la conexión.

## Pasos (una sola vez)

1. Publicar las dos funciones. `aviso-dropanas` va con "Verify JWT" apagado (DroPanas no manda token de Supabase; la seguridad es la firma).
2. En DroPanas › Mis Integraciones › API REST › Gestionar llaves: copiar la llave de producción (`live_sk_…`). En Supabase › Edge Functions › Secrets: guardarla como `DROPANAS_API_KEY`.
3. En DroPanas › Mis Integraciones › Webhooks › Crear webhook: nombre "Tablero", URL `https://<proyecto>.supabase.co/functions/v1/aviso-dropanas`, marcar los eventos `order.*` e `incident.created`. Copiar el Webhook Secret (solo se muestra una vez) y guardarlo en Supabase como `DROPANAS_WEBHOOK_SECRET`.
4. Llamar `sincronizar-dropanas?prueba=1` (debe dar `con_llave: 200`, `modo: live`) y luego `?dias=120`.
5. Programar `sincronizar-dropanas` cada 30 minutos con pg_cron.

## Qué no guarda

Nombre, teléfono, cédula ni dirección del cliente. Solo estado, ciudad, montos, transportadora y número de guía.
