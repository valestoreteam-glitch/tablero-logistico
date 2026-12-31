# Tablero logístico en vivo · VALESTORETEAM

Sala de control de la operación contra entrega en Colombia, Guatemala, Honduras, Nicaragua, Costa Rica, Perú, República Dominicana, Ecuador, Venezuela y Chile.

La página principal, después del acceso, es una sala holográfica: globo de puntos que se gira y se acerca, anillos y hexágonos por indicador, camiones del proceso y paneles de vidrio. Cada asesor es el país (VALE Colombia y los demás). VALE Marketing queda aparte, sin cifras inventadas. Toda la pantalla está en español. Si una cifra no existe, dice «Pendiente de datos».

## Cómo verlo en este equipo

```bash
npm install
npm run dev
```

Abre http://127.0.0.1:41731

La pantalla pide la clave del equipo. En Vercel manda `TABLERO_CLAVE_HASH` (huella scrypt). `TABLERO_CLAVE` solo se usa si esa huella no está. En este equipo el respaldo va en `.env.local`, que no se sube al repositorio.

Para la versión compilada:

```bash
npm run build
npm start -- -H 0.0.0.0 -p 41731
```

## Datos

Con la base legible, el indicador dice **En vivo** y los números salen de pedidos, guías, novedades, entregas y recaudo. Si la lectura falla, usa el respaldo del material (historial Effi, semáforo de 1.120 ciudades, planilla del 1 al 5 de marzo de 2026, Unmerco y coberturas) y muestra **Sin conexión**. Un país sin filas queda en «Pendiente de datos». Si entran filas nuevas, los indicadores se recalculan solos.

El navegador no lee la base: pide `/api/datos` y `/api/movimientos`, que solo responden a quien entró con la clave del tablero. La llave de la base se queda en el servidor.

## Cerrar la base (en este orden)

1. Publicar esta versión.
2. En Vercel, crear la variable `SUPABASE_SERVICE_KEY` (secreta, sin `NEXT_PUBLIC_`) con la llave secreta de Supabase, y volver a publicar.
3. Comprobar que el tablero dice **En vivo**.
4. Ejecutar `supabase/cerrar-lectura-publica.sql` en el editor SQL de **vale-logistica**. Antes del paso 2 dejaría el tablero sin datos.

## Cuentas de prueba

En `/cuentas` el dueño crea una cuenta por persona. Cada una entra por `/acceso` con su clave personal y ve solo «Mi operación». Necesita `SUPABASE_SERVICE_KEY` en Vercel y ejecutar una vez `supabase/cuentas.sql`.

- Effi, Dropi y DroPanas: la persona pega su llave y el tablero lee sus guías cada diez minutos mientras tiene la página abierta. La llave se guarda cifrada con `SUPABASE_SERVICE_KEY`: si esa llave cambia, hay que volver a pegarla y a entrar.
- Mastershop y Drop: la persona pega en su plataforma el enlace que le da la página.

## SQL que debe aplicar el dueño

Archivo: `supabase/politicas-lectura-y-tiempo-real.sql`

Hay que pegarlo en el editor SQL del proyecto **vale-logistica** y ejecutarlo. No modifica filas. No publica la tabla de secretos.

Ese archivo ya está aplicado. **No lo vuelva a ejecutar después de cerrar la base:** abriría otra vez la lectura pública. La columna de datos personales no se lee desde el tablero.

## Publicar

El proyecto usa Next.js y está listo para Vercel.

La dirección de producción es https://tablero-logistico-valestoreteam-glitch.vercel.app

1. `TABLERO_CLAVE_HASH` abre la pantalla propia del tablero. `TABLERO_CLAVE` queda de respaldo. No es la autenticación de Vercel.
2. Si quiere cambiar la base, use `SUPABASE_URL` y `SUPABASE_SERVICE_KEY`.
3. Para entrar desde el celular sin el muro de Vercel: proyecto `tablero-logistico`, Settings, Deployment Protection, Vercel Authentication, Disabled. Los dominios propios no usan ese muro.

## Qué no está

- Las llaves de Effi, Mastershop, Dropi, DroPanas y Drop. Sin ellas las tablas de operación no se llenan solas.
- Transportadoras de Venezuela y Chile: el dueño las pasará cuando se las entreguen.
- Moneda de Venezuela.
- Recaudo, cancelaciones antes del envío y novedades resueltas del historial: no están en el material.

## Publicación

El proyecto de Vercel está conectado a este repositorio: cada push a `main` se publica solo en producción.

## Calculadora de rentabilidad

Está en `/calculadora`, detrás de la misma clave del tablero. Es la calculadora publicada, sin cambios, en `public/calculadora-app/index.html`.

- Para actualizarla: `node scripts/traer-calculadora.mjs /ruta/a/index.html`. No acepta la copia que trae el catálogo propio, porque este repositorio es público.
- Los productos se guardan en el navegador de cada persona y por dirección web. Para pasarlos desde la otra calculadora: allá «Descargar respaldo» (`scripts/boton-respaldo-calculadora.js`), aquí «Traer mis productos». Solo agrega; nunca borra ni reemplaza.
