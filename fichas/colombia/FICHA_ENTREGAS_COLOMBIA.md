# Ficha de entregas Colombia, para el vendedor

Versión 2 · 7 dic 2026 (agrega tiempos de entrega) · Hecha por el proyecto central (Claude). La ejecuta VALE Colombia en Grok Bot.

**Para qué sirve:** VALE Colombia (logística) le pasa esto al vendedor de Colombia. Así el vendedor le dice al cliente cómo paga, qué transportadoras hay, cuándo sale y dónde puede retirar, sin inventar nada.

**Archivo de consulta por ciudad:** `ciudades_colombia.csv` (1.120 ciudades). Siempre se busca ahí la ciudad del cliente antes de cerrar la venta.

## 1. Cómo usar la ficha en cada venta

1. Pedir ciudad y departamento del cliente.
2. Buscar la ciudad en `ciudades_colombia.csv` (probar sin tildes y con variantes de escritura).
3. Si la ciudad **no aparece**, decir que hay que validar la cobertura con logística. No prometer envío.
4. Si aparece, decirle al cliente la **forma de pago** de esa ciudad (columna `forma_de_pago`).
5. Decirle el **tiempo de entrega** según el producto (Unmerco u otro proveedor) y la ciudad (punto 6).
6. Mostrar **todas** las transportadoras disponibles. El cliente o el dueño elige; el vendedor no asigna.
7. Si el cliente quiere **retirar en oficina**, ver la columna `oficinas_retiro` y cobrar el anticipo (punto 3).

## 2. Forma de pago según la ciudad

| Columna `forma_de_pago` | Qué decirle al cliente |
|---|---|
| Contraentrega normal | Paga al recibir. |
| Cobrar el flete por anticipado | Paga el envío antes de despachar y el producto al recibir. |
| Prepago obligatorio | Paga todo antes de despachar. No se envía contraentrega. |

El color del semáforo (`semaforo`) y el porcentaje (`devolucion_pct`) indican qué tanto se devuelven los pedidos en esa ciudad. Rojo es desde 29 % de devolución. Sirve para que el vendedor confirme bien los datos y la intención de compra del cliente en ciudades amarillas y rojas.

## 3. Retiro en oficina

- Se cobra un **anticipo de $10.000** para retiro en oficina. Esto aplica solo en Colombia.
- Coordinadora (Puntos Droop): varios puntos reciben y entregan **solo guías sin recaudo**. Si el pedido es contraentrega, hay que confirmar que esa oficina sí entrega guías con recaudo.

## 4. Transportadoras de Colombia

Envía, Servientrega, Coordinadora, 99 Minutos, Domina e Interrapidísimo. La columna `menor_devolucion` muestra las dos con menor devolución en esa ciudad, como referencia. La columna `ruteo_recomendado` viene de la hoja del dueño.

## 5. Despacho y horas de corte (bodegas Unmerco)

Si la ciudad tiene `bodega_unmerco`, el pedido sale de esa bodega con su hora de corte (`corte_bodega`). Un pedido confirmado **después del corte sale al siguiente turno de trabajo**. Por ahora solo Colombia tiene horas de corte.

## 6. Tiempos de entrega (regla del dueño, 7 dic 2026)

Primero se mira **de quién es el producto**. Los productos de Unmerco se etiquetan como Unmerco.

| Producto | Ciudad | Tiempo que se le dice al cliente |
|---|---|---|
| Unmerco (pedido subido a Mastershop, sale por Swayp) | Ciudad con bodega Unmerco (columna `bodega_unmerco` con dato) | **1 a 2 días hábiles (24 a 48 horas)** |
| Unmerco | Ciudad sin bodega Unmerco | **3 a 5 días hábiles** |
| Otro proveedor | Todo el país | **3 a 5 días hábiles** |

- La columna `entrega_producto_unmerco` ya trae el tiempo correcto para cada ciudad. La columna `entrega_otro_proveedor` siempre dice 3 a 5 días hábiles.
- Para productos de otro proveedor, el dueño clasifica y da la orden de despacho de cada uno. El vendedor no promete nada distinto a 3 a 5 días hábiles.
- Unmerco tiene 46 bodegas en el país. La ficha tiene 45 con sus municipios; si una ciudad no aparece con bodega, se usa 3 a 5 días hábiles hasta que logística confirme.
- Referencia: el promedio real de Colombia en la base es de 6,6 días desde la guía hasta la entrega. Esto sirve para vigilar el cumplimiento; al cliente se le da el tiempo de la tabla.

## 7. Lo que el vendedor NO hace

- No asigna transportadora, no monta guías, no cancela, no reembolsa.
- No inventa coberturas, oficinas ni tiempos.
- Un pedido de otro país se pasa al asistente de ese país.

## 8. Metas que esto cuida (planilla KPI Colombia)

Despacho 95 % o más · entrega 95 % o más · devolución menor al 10 % · cancelación 5 % o menos · conversión de mensajes 20 % o más (fuera del bono). Jornada de 6 p. m. a 6 p. m.

## Pendiente de confirmar por el dueño

- La bodega Unmerco número 46 (la ficha tiene 45).
- 115 ciudades en verde piden "prepago obligatorio" en la hoja original. Se respeta la hoja, pero conviene revisarlas.
