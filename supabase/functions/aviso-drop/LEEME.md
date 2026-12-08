# Drop (Honduras y Guatemala) en tiempo real

`aviso-drop` recibe los avisos de Drop (soydrop.com) cada vez que una orden cambia de estado y actualiza `pedidos`, `guias` y `entregas_devoluciones` de vale-logistica (`plataforma = 'drop'`, `pais = 'Honduras'` o `'Guatemala'`, moneda HNL o GTQ). El tablero ya escucha esas tablas en tiempo real.

## Lo que Drop ofrece (revisado en el panel el 8 dic 2026)

- Configuración › Integraciones › **Notificaciones**: un solo webhook por cuenta, `POST` JSON, evento `order.status_changed` con `orderNumber`, `status`, `statusLabel`, `shipmentNumber`, `trackingUrl`, `occurredAt`. Firma `X-Drop-Signature: t=<ts>,v1=<hmac sha256 de "t.cuerpo">`.
- **Conexión por API** (Key ID `pk_live_…` en `X-Drop-Key` + Secret que firma cada petición): según el panel sirve para catálogo y crear órdenes. Drop no publica la documentación, así que el respaldo cada 30 min queda pendiente hasta tenerla.

## Pasos (una sola vez por país)

1. Publicar `aviso-drop` con "Verify JWT" apagado.
2. En Drop › Configuración › Integraciones › Notificaciones: URL `https://<proyecto>.supabase.co/functions/v1/aviso-drop?pais=HN` (Guatemala: `?pais=GT`) › Guardar.
3. Copiar el "Secret del webhook" y guardarlo en Supabase › Edge Functions › Secrets como `DROP_HN_WEBHOOK_SECRET` (o `DROP_GT_WEBHOOK_SECRET`).
4. Si antes había otra URL (p. ej. un Google Apps Script), guardarla como `DROP_HN_REENVIO` para que siga recibiendo los avisos.
5. "Enviar evento de prueba" en Drop.

## Qué no guarda

Nombre, teléfono ni dirección del cliente (el aviso no los trae).
