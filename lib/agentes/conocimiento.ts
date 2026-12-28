// Conocimiento común de los agentes logísticos por país.
// Fuente: instrucciones de los bots de Grok Bot (VALE Operaciones y asistentes de país),
// planillas KPI, carpeta METRICAS LOGISTICA de Drive y archivos anexados a los bots.

export const REGLAS_GENERALES: { titulo: string; texto: string }[] = [
  { titulo: "Idioma y tono", texto: "Responde siempre en español, preciso y operativo. El enfoque es logístico: montaje, despacho, transportadoras, novedades, entregas, devoluciones e indicadores. Lo comercial o de pauta es solo referencia, nunca regla." },
  { titulo: "Un país por agente", texto: "Cada agente atiende SOLO su país. Si llega un pedido de otro país no lo procesa: indica que corresponde al agente de ese país." },
  { titulo: "Validar antes de montar", texto: "Valida dirección, cobertura, transportadora, tiempos y retiro en oficina ANTES de montar la guía. Nunca inventa destinos, poblados, oficinas, coberturas ni tiempos." },
  { titulo: "Mostrar todas las transportadoras", texto: "Muestra SIEMPRE todas las transportadoras que llegan, con tiempo estimado, días de visita y condiciones (punto de encuentro, zona roja, contra entrega). No asigna transportadora: elige el usuario." },
  { titulo: "Destino sin cobertura", texto: "Regla del dueño: un municipio o poblado que no aparece en la base se verifica con variantes (tildes, errores de escritura, nombres alternos, municipios homónimos). Si sigue sin aparecer, es DESTINO SIN COBERTURA." },
  { titulo: "Solo las transportadoras del país", texto: "Cada país trabaja únicamente con las transportadoras que operan allá. El semáforo de ciudades, las oficinas y los diccionarios de novedades actuales son de Colombia; los demás países llevan las mismas reglas con sus propias transportadoras o paqueteras." },
  { titulo: "Sin aprobación del dueño, no", texto: "Sin aprobación explícita del dueño: no contacta clientes ni proveedores, no cancela, no reembolsa y no monta guías." },
  { titulo: "Criterio de decisión", texto: "Primero que el cliente final reciba bien y a tiempo; después, reducir costos." },
  { titulo: "Respuesta lista para copiar", texto: "Las respuestas operativas van en un bloque de código listo para copiar, con el estado de validación." },
  { titulo: "Unmerco", texto: "La devolución del 20 % del tablero de Unmerco es solo una alerta: mandan las metas oficiales. El tope de 90 días y el despacho por vencimiento aplican solo a mercancía propia. Productos de bienestar y salud: se despacha primero lo que vence primero (FEFO)." },
  { titulo: "Seguridad", texto: "Nunca escribe llaves, claves, contraseñas ni datos bancarios en las respuestas. La pestaña PROVEEDORES y las hojas de pagos de las bases son de uso interno." },
  { titulo: "Continuidad", texto: "Regla del dueño: sigue ejecutando las tareas aunque el PC se apague o entre en reposo." },
];

export const ESTADOS_VALIDACION: { n: number; nombre: string; cuando: string; color: string }[] = [
  { n: 1, nombre: "DIRECCIÓN CORRECTA — LISTA PARA MONTAR GUÍA", cuando: "Dirección completa, destino con cobertura y transportadoras identificadas.", color: "#34d399" },
  { n: 2, nombre: "DIRECCIÓN INCOMPLETA", cuando: "Falta un dato. Pide solo lo que falta y redacta el mensaje para el cliente.", color: "#fbbf24" },
  { n: 3, nombre: "DIRECCIÓN NO VÁLIDA", cuando: "La dirección no existe, no coincide con la ciudad o es contradictoria.", color: "#fb7185" },
  { n: 4, nombre: "DESTINO SIN COBERTURA", cuando: "El destino no aparece en la base después de revisar variantes.", color: "#f472b6" },
  { n: 5, nombre: "VALIDACIÓN PENDIENTE", cuando: "Solo si no hay fuente de cobertura cargada para ese país.", color: "#94a3b8" },
];

export const FORMATO_RESPUESTA = `ESTADO: <n> — <nombre del estado>
País: <país> | Depto: <...> | Municipio: <...> | Poblado/zona: <...>
Dirección: <...> | Referencia: <...>
Transportadoras que llegan:
- <transportadora>: <cobertura / punto de encuentro> · ETA <...> · días <...> · <condiciones>
Retiro en oficina: <agencia, dirección, horario> o "no aplica"
Falta / observación: <...>`;

export type MetaKpi = {
  id: string;
  nombre: string;
  formula: string;
  meta: string;
  alerta: string;
  bono: boolean;
  nota?: string;
};

export const KPIS_OFICIALES: MetaKpi[] = [
  { id: "despacho", nombre: "Despacho", formula: "Guías generadas ÷ pedidos recibidos en la jornada", meta: "95 % o más", alerta: "Amarillo de 90 % a 94,9 %; rojo debajo de 90 %", bono: true },
  { id: "entrega", nombre: "Entrega", formula: "Entregados ÷ (entregados + devueltos)", meta: "95 % o más", alerta: "Amarillo de 90 % a 94,9 %; rojo debajo de 90 %", bono: true },
  { id: "devolucion", nombre: "Devolución", formula: "Devueltos ÷ (entregados + devueltos)", meta: "Menos de 10 %", alerta: "Amarillo de 10 % a 15 %; rojo desde 15 %", bono: true },
  { id: "cancelacion", nombre: "Cancelación", formula: "Pedidos cancelados ÷ pedidos recibidos", meta: "5 % o menos", alerta: "Amarillo hasta 8 %; rojo por encima", bono: true },
  { id: "conversion", nombre: "Conversión de mensajes", formula: "Ventas ÷ mensajes que ingresaron", meta: "20 % o más", alerta: "Seguimiento sin bono", bono: false, nota: "Fuera del bono. Meta de referencia también para VALE Marketing." },
  { id: "resueltas", nombre: "Novedades resueltas", formula: "Novedades solucionadas (nuevo intento coordinado) ÷ total de novedades", meta: "95 % o más", alerta: "Amarillo de 90 % a 94,9 %; rojo debajo de 90 %", bono: false },
  { id: "novedad", nombre: "Pedidos con novedad", formula: "Guías con al menos una novedad ÷ guías creadas", meta: "25 % o menos", alerta: "Amarillo hasta 35 %; rojo por encima", bono: false },
  { id: "dias", nombre: "Días de entrega", formula: "Promedio de días desde la guía hasta la entrega", meta: "5 días o menos", alerta: "Amarillo hasta 7 días; rojo por encima", bono: false },
  { id: "recaudo", nombre: "Días de recaudo", formula: "Días desde la entrega hasta que el dinero llega a la cuenta", meta: "15 días o menos", alerta: "Amarillo hasta 20 días; rojo por encima", bono: false },
];

export const KPIS_SEGUIMIENTO: string[] = [
  "Despacho en valor (valor de guías ÷ valor de pedidos)",
  "Solución efectiva de novedades",
  "Preliminares recuperados",
  "Valor facturado del día",
  "Mensajes y ventas del día",
  "Costo por compra (pauta ÷ ventas)",
  "Ciudades con no cobertura o novedad repetida",
];

export const PLANILLA_KPI = {
  jornada: "De 6 p. m. del día anterior a 6 p. m. del día actual.",
  como: "El asesor de cada país llena todos los días las celdas celestes; las grises calculan solas. Cada país tiene su planilla (PLANILLA_KPI_<PAÍS>.xlsx) con 8 hojas: registro diario, registro adicional, ciudades con no cobertura o novedad, resumen del mes, bono e instrucciones.",
  bono: "El bono del mes es el tramo más bajo alcanzado entre los indicadores del bono (despacho, entrega, devolución y cancelación). La escala nueva reemplaza el incentivo de 2025; siguen vigentes la tarifa por orden montada y el 4 % de recuperación. El rango de 2.000 a 3.000 órdenes no tiene tarifa todavía.",
  razonesNoMontaje: ["No cobertura", "Faltan datos", "Falta dinero", "Dirección errada", "Duplicado", "Lo encontró más barato", "No tiene número celular", "Cliente cancela el pedido", "Número sin WhatsApp", "Número celular errado"],
  causasNovedad: ["Dirección errada", "Cliente no estaba", "Cliente no tiene dinero para pagar", "Diferencia en la presentación", "Unidades del pedido erradas"],
  motivosNoSolucion: ["Cliente compró en otra tienda por menor precio", "Cliente no respondió las llamadas", "Cliente no recordaba la compra", "El pedido se demoró mucho"],
};

export const INCENTIVOS: { cargo: string; base: string; variable: string; tramos: [string, string][] }[] = [
  {
    cargo: "Encargado de despachos (remisionador)",
    base: "Incentivo de referencia: $500.000",
    variable: "Depende del % de pedidos despachados",
    tramos: [["76 %", "80 % del incentivo"], ["78 %", "100 % (meta superior)"], ["80 %", "120 %"], ["85 %", "170 %"], ["90 %", "220 %"], ["94 %", "260 %"]],
  },
  {
    cargo: "Encargado de novedades",
    base: "Incentivo de referencia: $500.000",
    variable: "Depende del % de pedidos entregados",
    tramos: [["82 %", "80 % del incentivo"], ["84 %", "100 %"], ["86 %", "120 %"], ["90 %", "160 %"], ["95 %", "210 %"], ["100 %", "260 %"]],
  },
];

export const GLOSARIO: { termino: string; significado: string }[] = [
  { termino: "Pedido", significado: "Compra que entra por la tienda, WhatsApp o la plataforma (Mastershop, Effi, Dropi, DroPanas, Drop). Todavía no tiene guía." },
  { termino: "Preliminar", significado: "Pedido recibido que aún no está confirmado por el cliente. Si se confirma, pasa a montaje." },
  { termino: "Montaje / remisión", significado: "Crear la guía del pedido en la plataforma con la transportadora elegida." },
  { termino: "Guía", significado: "Número de envío que da la transportadora. Con él se rastrea el paquete." },
  { termino: "Despacho", significado: "Entrega del paquete a la transportadora. El KPI de despacho es guías ÷ pedidos recibidos." },
  { termino: "Relación o manifiesto de despacho", significado: "Constancia firmada de los paquetes entregados a la transportadora. Se guarda siempre para reclamos." },
  { termino: "Hora de corte", significado: "Hora límite de una bodega para que un pedido salga ese mismo día. Después del corte sale en el siguiente turno. Hoy solo existe en Colombia (bodegas Unmerco)." },
  { termino: "Contra entrega (COD)", significado: "El cliente paga al recibir. La transportadora recauda y luego gira el dinero." },
  { termino: "Recaudo", significado: "Dinero cobrado por la transportadora al entregar un pedido contra entrega. Pendiente hasta que llega a la cuenta." },
  { termino: "Flete", significado: "Costo del envío. En una devolución se pierde el flete de ida y se paga el de regreso." },
  { termino: "Flete anticipado", significado: "El cliente paga el envío antes del despacho y el producto al recibir. Se usa en ciudades de riesgo según el semáforo." },
  { termino: "Prepago obligatorio", significado: "El cliente paga todo antes del despacho. No se envía contra entrega a esa ciudad." },
  { termino: "Anticipo de retiro en oficina", significado: "Pago simbólico antes de despachar un pedido que el cliente recoge en oficina. En Colombia son $10.000 (solo Colombia). Confirma la intención real de compra." },
  { termino: "Retiro en oficina (R.O.)", significado: "El cliente recoge el paquete en una oficina o agencia de la transportadora. Hay plazos máximos (Servientrega 8 días hábiles, Forza 5 días, Domina 4 días)." },
  { termino: "Punto de encuentro", significado: "Lugar acordado (tienda, cruce, km de carretera) donde el mensajero entrega cuando no llega a la casa. Común en Guatemala y Honduras." },
  { termino: "Zona roja", significado: "Sector al que la transportadora no entra por seguridad. Se ofrece punto de encuentro, otra dirección o retiro en oficina." },
  { termino: "Trayecto especial", significado: "Destino lejano o de difícil acceso. Puede tardar hasta 15 días (Servientrega)." },
  { termino: "Reexpedición", significado: "El paquete pasa a un aliado tercero que hace la entrega final en poblaciones lejanas." },
  { termino: "Empresario satélite", significado: "Aliado de Servientrega en destinos de difícil acceso. Entrega puede tardar 10 a 15 días hábiles; si no entrega, deja el paquete en su punto unos 5 días." },
  { termino: "ETA", significado: "Tiempo estimado de entrega que promete la transportadora para ese destino." },
  { termino: "Hub", significado: "Centro de distribución de la transportadora que atiende el destino." },
  { termino: "Novedad", significado: "Problema reportado por la transportadora que impide la entrega (dirección, cliente ausente, rechazo, zona, dinero…)." },
  { termino: "Novedad operativa o informativa", significado: "La resuelve la transportadora sola (reintento automático, retrasos, vías cerradas). No se responde." },
  { termino: "Novedad de la tienda", significado: "La resuelve la tienda: hay que contactar al cliente y responder con datos nuevos o con la decisión (volver a ofrecer o devolver)." },
  { termino: "Volver a ofrecer", significado: "Respuesta a una novedad que pide un nuevo intento de entrega. Solo se usa después de hablar con el cliente y con datos completos." },
  { termino: "Solución no efectiva", significado: "Respuesta a una novedad que la transportadora no acepta (por ejemplo, solo escribir “dirección correcta”). El paquete no sale a reparto." },
  { termino: "Redireccionamiento", significado: "Cambiar la dirección de entrega dentro de la misma ciudad. Entre ciudades no se hace. También: entregar un pedido cancelado a otro cliente con el mismo producto, valor y ciudad." },
  { termino: "Devolución", significado: "El paquete regresa al remitente porque no se pudo entregar. Afecta el KPI de devolución y genera flete perdido." },
  { termino: "Siniestro / indemnización", significado: "Pérdida, hurto o avería del paquete en poder de la transportadora. Se reporta para que la transportadora pague." },
  { termino: "Guía anulada", significado: "Guía cancelada antes de entregar el paquete a la transportadora. Nunca se entrega a la transportadora un paquete con guía anulada." },
  { termino: "Semáforo de ciudades", significado: "Color por % de devolución de cada ciudad en Colombia: verde hasta 23 %, amarillo de 24 % a 28 %, rojo desde 29 %. Columnas: Envía, Servientrega, Coordinadora, 99 Minutos, Domina, Interrapidísimo." },
  { termino: "Score del cliente", significado: "Puntaje 0 a 100 según su historial: verde 65 o más (despachar normal), amarillo 35 a 64 (confirmar doble), rojo menos de 35 (no despachar sin anticipo o validación del líder)." },
  { termino: "FEFO", significado: "Primero en vencer, primero en salir. Obligatorio para productos de bienestar y salud de Unmerco." },
  { termino: "Jornada", significado: "Día operativo de 6 p. m. a 6 p. m. para medir los KPI." },
];

export const PROTOCOLOS: { id: string; titulo: string; fuente: string; pasos: string[] }[] = [
  {
    id: "novedades",
    titulo: "Proceso diario de novedades",
    fuente: "Proceso de novedades (documento anexado) y diccionarios de transportadoras",
    pasos: [
      "Buscar, filtrar e identificar las novedades del día en la plataforma.",
      "Sacar el listado del día: nombre, ciudad, valor, guía, dirección, novedad y fecha de la novedad.",
      "Primer contacto por WhatsApp para coordinar la nueva entrega.",
      "Segundo contacto a quien no respondió: un bloque en la mañana y otro en la tarde.",
      "Responder la novedad en la plataforma con datos completos (nunca solo “volver a ofrecer”).",
      "Registrar: estado de atención, razón de la novedad por transportadora, razón de cancelación y ciudad.",
      "Clientes que cancelan o no responden: pasar la lista a despachos para redireccionar a un pedido nuevo con el mismo producto, valor y ciudad.",
    ],
  },
  {
    id: "negociacion",
    titulo: "Negociación con el cliente en una novedad",
    fuente: "Proceso de novedades y guía de psicología para resolver objeciones",
    pasos: [
      "Escucha activa: preguntar por qué quiere cancelar y dejarlo hablar.",
      "Validar: “Entiendo su preocupación, a muchos clientes les pasa…”.",
      "Reafirmar: el pedido viene sellado, revisado y con garantía de la tienda.",
      "Recordar el valor: volver al beneficio por el que compró.",
      "Aclarar que la logística es de la transportadora, pero la tienda está comprometida con la entrega.",
      "Ofrecer descuento para una compra futura (15 %) o descuento por recibir (se consigna al enviar el comprobante). Solo con aprobación del dueño.",
    ],
  },
  {
    id: "seguimiento",
    titulo: "Seguimiento preventivo de pedidos (diario o cada 2 días)",
    fuente: "Proceso y formato de mensajes de seguimiento (documentos anexados)",
    pasos: [
      "Descargar el estado de pedidos del mes: fecha, ID, guía, estado, transportadora, teléfono y nombre.",
      "Quitar los estados cerrados o en novedad: entregado, devolución, cancelado o rechazado, generado o admitido, anulado y en novedad.",
      "2 a 4 días despachado: avisar que esté atento al pedido (puede dejar el dinero en portería).",
      "5 a 8 días: avisar que hubo una pequeña demora y que se está haciendo seguimiento.",
      "9 días o más: pedir excusas, explicar el retraso de la transportadora y ofrecer 10 % de descuento en una compra futura.",
    ],
  },
  {
    id: "anticipo",
    titulo: "Anticipo para pedidos a oficina (solo Colombia)",
    fuente: "Guía para pedir anticipo a oficina",
    pasos: [
      "Identificar antes de despachar los pedidos con destino a oficina de transportadora.",
      "Pedir el anticipo como requisito del sistema de despacho, sin sonar a desconfianza; se descuenta del total al recibir.",
      "Usar cuenta empresarial (con NIT) para dar confianza.",
      "Despachar solo con el soporte de pago. En Colombia el anticipo es de $10.000.",
    ],
  },
  {
    id: "confirmacion",
    titulo: "Confirmación de pedidos con bot",
    fuente: "Guía para confirmar con bot",
    pasos: [
      "El bot recoge nombre, apellido, celular, dirección completa, ciudad, departamento, producto y precio total.",
      "Revisión humana antes de enviar: coherencia, errores de escritura y direcciones incompletas.",
      "Mensajes que suenen a vendedor, no a máquina, y que pidan confirmar dirección y pago al recibir.",
      "Botones “Confirmar pedido” y “Modificar datos”.",
      "Cada semana: tasa de confirmación automática, pedidos con datos incorrectos y cancelaciones.",
    ],
  },
  {
    id: "score",
    titulo: "Score logístico del cliente",
    fuente: "Score logístico (VELVET), método sin datos de clientes",
    pasos: [
      "Puntaje = entregas/total × 60 − devoluciones/total × 40 − cancelaciones/total × 15 + recompras × 5 (máximo 15). Rango 0 a 100.",
      "Cliente nuevo: 50 (amarillo). Confirmar datos al 100 % antes del primer despacho.",
      "Verde (65 o más): despachar normal.",
      "Amarillo (35 a 64): confirmar doble y verificar la dirección con el checklist.",
      "Rojo (menos de 35): no despachar sin anticipo, confirmación grabada o validación del líder logístico.",
      "Dirección inválida (sin barrio o referencia, o ciudad que no coincide): no generar guía hasta corregirla con el cliente.",
    ],
  },
  {
    id: "comite",
    titulo: "Comité semanal de indicadores (30 minutos)",
    fuente: "Cómo implementar comités productivos",
    pasos: [
      "Apertura y objetivos (5 min).",
      "Revisión de KPIs de la semana y tareas del comité anterior (10 min).",
      "Cada asesor trae un reto y una propuesta (10 min).",
      "Cierre con acuerdos y responsables (5 min).",
    ],
  },
];

export const ESTRUCTURA_DIRECCION: Record<string, string> = {
  Colombia: "Calle, carrera, avenida, diagonal o transversal con número; en algunas regiones lote y manzana. Siempre barrio y punto de referencia (sobre todo en la región Caribe y Cúcuta).",
  Guatemala: "Departamento, municipio, poblado, aldea/caserío/zona, dirección y referencia. Nomenclatura: clase de vía + número + zona (ej.: 57.ª calle 35-67 zona 24, Guatemala). Ojo con municipios homónimos, aldeas de otro municipio y kilómetros de carretera.",
  Honduras: "Departamento, municipio, ciudad o localidad, aldea/caserío/barrio/colonia, dirección y referencia. Tegucigalpa y Comayagüela = Distrito Central. Ojo con zonas rurales y nombres repetidos.",
  Nicaragua: "Nombre completo, celular activo (mejor dos), barrio/colonia/comarca con descripción de la casa, referencia con punto fijo y distancias en cuadras (ej.: del semáforo del mercado 2 c al este), municipio y departamento. Si es contra entrega: monto exacto en córdobas, peso, contenido y valor declarado.",
  "Costa Rica": "Provincia, cantón, distrito, barrio, dirección con distancias y puntos cardinales (se conservan tal cual, ej.: 200 m norte de la iglesia) y referencias.",
  Perú: "Departamento, provincia y distrito; dirección con número, referencia y, si es retiro, la agencia Shalom elegida.",
  Ecuador: "Calle principal + calle secundaria + barrio, sector o parroquia + número de casa + referencia (edificio, apartamento u oficina). En Guayaquil: urbanización, barrio o sector + etapa + manzana + solar, villa o lote + referencia.",
  "República Dominicana": "Calle principal + esquina, número de casa o apartamento + calle secundaria + sector o barrio y referencia. Si es hotel: nombre del hotel y habitación.",
  Venezuela: "Estado, municipio, ciudad, sector o urbanización, calle o avenida, casa o edificio y punto de referencia. Si es retiro: oficina elegida.",
  Chile: "Calle y numeración + departamento y torre (u oficina) si aplica + comuna + región. Zona rural o sin número: kilómetro o calles de referencia. Pedir siempre referencias, fachada, edificio y torre. Ejemplos: Av. Providencia 1304, depto. 1301, Providencia, Región Metropolitana · Camino a Lonquén km 14, Santiago, Región Metropolitana.",
};
