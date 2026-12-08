# Sincronización DroPanas (Venezuela)

Función de Supabase que cada 30 minutos copia los pedidos de DroPanas a las tablas `pedidos`, `guias` y `entregas_devoluciones` de vale-logistica, con `plataforma = 'dropanas'` y `pais = 'Venezuela'`. Montos en dólares.

## Pasos (una sola vez)

1. En DroPanas: Mis Integraciones › API REST › Gestionar llaves. Copiar la llave de producción (empieza por `live_sk_`).
2. En Supabase (proyecto vale-logistica): Edge Functions › Secrets › Add new secret. Nombre `DROPANAS_API_KEY`, valor la llave. Guardar.
3. Probar: llamar la función con `?prueba=1`. Debe responder `con_llave: 200` y `modo: live`.
4. Carga inicial: llamar con `?dias=120`.
5. Programar cada 30 minutos con pg_cron (igual que Mastershop).

## Qué no guarda

Nombre, teléfono, cédula ni dirección del cliente. Solo estado, ciudad, montos, transportadora y número de guía.

## Más adelante

DroPanas también manda avisos al instante (webhooks `order.status_changed`, `order.delivered`, `incident.created`, firmados con HMAC-SHA256). Se pueden sumar para que el tablero cambie en segundos.
