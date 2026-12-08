-- VALESTORETEAM · tablero logístico
-- Respaldo de Dropi cada 30 minutos (los avisos en vivo llegan por aviso-dropi). Ejecutar en vale-logistica.
-- Reemplazar <ANON_KEY> por la clave anon del proyecto (Project Settings › API). No borra nada.
select cron.schedule('sincronizar-dropi', '7,37 * * * *', $$
  select net.http_get(
    url := 'https://mfkektmovjcbdohyjbfk.supabase.co/functions/v1/sincronizar-dropi',
    headers := jsonb_build_object('Authorization', 'Bearer <ANON_KEY>'),
    timeout_milliseconds := 120000);
$$);
