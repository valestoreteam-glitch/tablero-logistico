// Catálogo de los documentos anexados a los bots de Grok Bot y de la carpeta METRICAS LOGISTICA.
// Solo se describen; los archivos originales están en la carpeta del proyecto (bots-grok/fuentes)
// y, cuando existe, en Google Drive. Las hojas con pagos, claves o datos de clientes no se publican.

export type Ambito = "todos" | string[];

export type Documento = {
  id: string;
  titulo: string;
  archivo?: string;
  tipo: "Excel" | "PDF" | "Word" | "Video" | "Imágenes" | "Página web" | "CSV" | "PowerPoint";
  grupo: "Operación, KPI y novedades" | "Diccionarios de transportadoras" | "Cobertura y bases" | "Unmerco y Colombia" | "Comercial (solo referencia)";
  paises: Ambito;
  resumen: string;
  claves: string[];
  drive?: string;
  aviso?: string;
  texto?: boolean;
};

const D = (id: string) => `https://drive.google.com/file/d/${id}/view`;
const DOC = (id: string) => `https://docs.google.com/document/d/${id}/edit`;
const HOJA = (id: string) => `https://docs.google.com/spreadsheets/d/${id}/edit`;
const UNMERCO = ["Colombia", "Guatemala", "Costa Rica", "Perú", "Ecuador", "República Dominicana", "Venezuela", "Chile"];

export const DOCUMENTOS: Documento[] = [
  // Operación, KPI y novedades
  { id: "kpi-vale", titulo: "KPI equipo operativo VALESTORETEAM", archivo: "operaciones-reglas-kpi-novedades/KPI´s equipo operativo VALESTORETEAM.xlsx", tipo: "Excel", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("15sGk0JrZC-REYoGTjHczYmmj7vWmZKKN"),
    resumen: "Planilla diaria del equipo en tres bloques: ventas, despachos y novedades. Base de las planillas KPI de cada país.",
    claves: ["Ventas: mensajes que ingresaron, ventas y % de conversión.", "Despachos: pedidos, remisiones generadas, preliminares sin confirmar, remisiones no montadas y % despachado, con razón de no montaje y ciudad de no cobertura.", "Novedades: total, solucionadas, retenidas, no solucionadas, % de solución, causa por transportadora, motivo de no solución y ciudad.", "La jornada va de 6 p. m. del día anterior a 6 p. m. del día actual."] },
  { id: "kpi-buha", titulo: "KPI equipo operativo (plantilla de referencia)", archivo: "operaciones-reglas-kpi-novedades/KPI´s equipo operativo - BUHA.xlsx", tipo: "Excel", grupo: "Operación, KPI y novedades", paises: "todos",
    resumen: "Plantilla original de despachos y novedades de la que salió la planilla de la tienda.", claves: ["Hojas: Despachos y Novedades.", "Mismas razones de no montaje y causas de novedad."] },
  { id: "kpi-monnier", titulo: "KPI equipo operativo (ejemplo de julio de 2024)", archivo: "operaciones-reglas-kpi-novedades/KPI´s equipo operativo Monnier - Julio _ 2024.xlsx", tipo: "Excel", grupo: "Operación, KPI y novedades", paises: "todos",
    resumen: "Ejemplo diligenciado de la planilla de ventas, despachos y novedades.", claves: ["Sirve como referencia de cómo se llena un mes completo."] },
  { id: "incentivos", titulo: "Pago de incentivos operacionales", archivo: "operaciones-reglas-kpi-novedades/Pago de incentivos operacionales - BUHA.xlsx", tipo: "Excel", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("17NHgrfuNEPH7B00QUv1hbbo5LOqNzUV5"),
    resumen: "Escalas de incentivo por cargo según el resultado del indicador.", claves: ["Despachos: depende del % despachado (76 % paga 80 %; 78 % paga 100 %; sube 10 puntos por cada punto).", "Novedades: depende del % entregado (82 % paga 80 %; 84 % paga 100 %).", "Comisiones de ventas por WhatsApp según conversión (mínimo 5 %).", "El enlace de Drive abre la versión VALESTORETEAM."] },
  { id: "bonificacion", titulo: "Bonificación del equipo logístico", archivo: "operaciones-reglas-kpi-novedades/Bonificacion Equipo Logistico.pdf", tipo: "PDF", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1l8iD4xFx0nUgy07KlXMLW59T1Kfz_WdU"), texto: true,
    resumen: "Cómo pagar bonos por resultado y no por presencia.", claves: ["Máximo 3 indicadores claros: entrega, cancelación y devolución.", "Bonos por escala (80 %, 85 %, 90 % de entrega).", "Mostrar los números cada semana y bonificar al equipo completo."] },
  { id: "proceso-novedades", titulo: "Proceso de novedades", archivo: "operaciones-reglas-kpi-novedades/Copia de 2. Proceso de novedades - BUHA_.docx", tipo: "Word", grupo: "Operación, KPI y novedades", paises: "todos", drive: DOC("1VeZHjvD-EsNJvSl8yWYSOKMEuYQwbk-WyMZK4WweIJY"), texto: true,
    resumen: "Paso a paso diario de novedades, negociación con el cliente, redireccionamiento y seguimiento preventivo.", claves: ["Dos contactos por WhatsApp (mañana y tarde).", "Registrar causa, cancelación y ciudad.", "Redireccionar pedidos cancelados a clientes nuevos con mismo producto, valor y ciudad.", "Seguimiento por días despachado: 2-4, 5-8 y 9 o más."] },
  { id: "formato-seguimiento", titulo: "Formato de mensajes para seguimiento de pedidos", archivo: "operaciones-reglas-kpi-novedades/Copia de Formato de mensajes para seguimiento de pedidos - BUHA_.docx", tipo: "Word", grupo: "Operación, KPI y novedades", paises: "todos", drive: DOC("12637wfIYIM_fQrW030zRPa7CjRzy9wA9RjOUYsHbur0"), texto: true,
    resumen: "Tres plantillas de WhatsApp según los días que lleva despachado el pedido.", claves: ["2 a 4 días: estar atento a la recepción.", "5 a 8 días: aviso de demora.", "9 días o más: disculpas y 10 % de descuento en compra futura."] },
  { id: "anticipo", titulo: "Guía para pedir anticipo a oficina", archivo: "operaciones-reglas-kpi-novedades/Guía para pedir anticipo a oficina (1).pdf", tipo: "PDF", grupo: "Operación, KPI y novedades", paises: ["Colombia"], drive: D("18GjMrAdVDQN_fVciNLjEZZ0PnZYmsenX"), texto: true,
    resumen: "Cómo pedir un anticipo simbólico a quien retira en oficina sin generar desconfianza.", claves: ["Se pide como requisito del sistema de despacho.", "Cuenta empresarial con NIT.", "En la tienda el anticipo es de $10.000 y solo aplica en Colombia."] },
  { id: "video-anticipo", titulo: "Video: estrategia para pedir anticipos a oficinas", tipo: "Video", grupo: "Operación, KPI y novedades", paises: ["Colombia"], drive: D("1e_OPszGOqCRnF6T5uq4zQHWceFlRA63c"),
    resumen: "Video de apoyo de la guía de anticipos.", claves: ["Complementa la guía en PDF."] },
  { id: "confirmar-bot", titulo: "Guía para confirmar pedidos con bot", archivo: "operaciones-reglas-kpi-novedades/GUIA PARA CONFIRMAR CON BOT.pdf", tipo: "PDF", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1wQ-6yTQ4A2kf2qS1EsTkTz139K5xf0pT"), texto: true,
    resumen: "Flujo correcto de confirmación automática con revisión humana.", claves: ["Datos obligatorios: nombre, apellido, celular, dirección, ciudad, departamento, producto y precio.", "Botones Confirmar y Modificar.", "Revisión semanal de la tasa de confirmación."] },
  { id: "objeciones", titulo: "Psicología para resolver objeciones en novedades", archivo: "operaciones-reglas-kpi-novedades/Guía Gratuita – Psicología para Resolver Objeciones en Novedades.pdf", tipo: "PDF", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1Ysk4Bpe-G4PWf8Vwx0VzX7AZBq2sgyZ6"), texto: true,
    resumen: "Las 4 claves para que el cliente reciba: escuchar, validar, reafirmar y recordar el valor.", claves: ["Frases listas para usar en cada paso."] },
  { id: "comites", titulo: "Cómo implementar comités productivos", archivo: "operaciones-reglas-kpi-novedades/Cómo Implementar Comités Productivos en tu Tienda Virtual.pdf", tipo: "PDF", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1zWKIHLdWo5uT3JK8hJlWqwDa9qzUqCgD"), texto: true,
    resumen: "Reunión semanal de 30 minutos para revisar KPI y acordar acciones.", claves: ["Agenda: apertura 5, resultados 10, retos 10, cierre 5 minutos."] },
  { id: "10-tareas", titulo: "10 tareas inteligentes del dueño de tienda virtual", archivo: "operaciones-reglas-kpi-novedades/🧠 10 TAREAS INTELIGENTES que debe hacer un dueño de tienda virtual (y no morir en el intento).pdf", tipo: "PDF", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1BtX_4XlfATCLnGWj5b2r2kwoOXjzvpVl"), texto: true,
    resumen: "Rutina del dueño: KPI semanales, delegar, automatizar y revisar.", claves: ["Revisar cada semana cancelaciones, devoluciones, entrega y flujo de caja."] },
  { id: "velvet", titulo: "Score logístico de clientes (VELVET)", archivo: "operaciones-reglas-kpi-novedades/VELVET_Score_Logistico (1).xlsx", tipo: "Excel", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1b38pUk24d3x9PxwUJW8w6ascxdB-Rjjx"),
    resumen: "Puntaje 0 a 100 por cliente para decidir si se despacha normal, con doble confirmación o con anticipo.", claves: ["Verde 65 o más, amarillo 35 a 64, rojo menos de 35.", "Checklist de verificación de dirección.", "Protocolo con Mastershop y Packing to go."], aviso: "La hoja de clientes tiene nombres y teléfonos: en el tablero solo se muestra el método." },
  { id: "costeo", titulo: "Costeo de productos", archivo: "operaciones-reglas-kpi-novedades/COSTEO DEF.xlsx", tipo: "Excel", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1UjMHoRDaUZ5O4Ar9s2XBqLk8Pz8bQrGH"),
    resumen: "Costeo por producto (flete, devolución, pauta y margen).", claves: ["Precio sugerido = costos ÷ 0,5.", "Incluye el costo de la devolución en el precio."] },
  { id: "estructura-costos", titulo: "Estructura de costos", tipo: "Excel", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1LwPUoW04sudu7BpQzvcGUJy8WPo8vDXJ"),
    resumen: "Estructura de costos de la operación (carpeta METRICAS LOGISTICA).", claves: ["Referencia para el flujo de caja logístico."] },
  { id: "tips", titulo: "Tips de logística en e-commerce", archivo: "operaciones-reglas-kpi-novedades/TIPS LOGISTICA (1).pdf", tipo: "PDF", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1ObhMl50G8q4ioKjHvWDRF1543NQvpueK"), texto: true,
    resumen: "Libro de buenas prácticas de logística para contra entrega en Colombia.", claves: ["Planeación, proveedores, inventario y estrategias de envío."] },
  { id: "qcommerce", titulo: "Libro de entregas rápidas (q-commerce)", archivo: "operaciones-reglas-kpi-novedades/dt-ebook-q-commerce_compressed (1) (1).pdf", tipo: "PDF", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1uVgEQZ6-Zeytsly1ZaMa3-ye6KJw3i1J"), texto: true,
    resumen: "Referencia sobre entregas rápidas y última milla.", claves: ["Solo referencia; no cambia metas."] },
  { id: "devolucion-img", titulo: "¿Sabes qué es una devolución en e-commerce? (carrusel)", archivo: "operaciones-reglas-kpi-novedades/Sabes qué es una devolución en e-commerce (1).zip", tipo: "Imágenes", grupo: "Operación, KPI y novedades", paises: "todos",
    resumen: "Carrusel de 12 imágenes que explica la devolución y su costo.", claves: ["Material de capacitación del equipo."] },
  { id: "trazabilidad-img", titulo: "Trazabilidad de las transportadoras (carrusel)", archivo: "operaciones-reglas-kpi-novedades/trazabilidad de las transportadoras. (1).zip", tipo: "Imágenes", grupo: "Operación, KPI y novedades", paises: ["Colombia"],
    resumen: "Carrusel de 9 imágenes sobre cómo rastrear las guías en cada transportadora.", claves: ["Material de capacitación del equipo."] },
  { id: "video-novedades", titulo: "Video: proceso de novedades VALESTORETEAM", tipo: "Video", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("18MRs1GX5ymP7s8klSf8lPYl-tBfsT77w"), resumen: "Grabación del proceso de novedades de la tienda.", claves: ["Capacitación interna."] },
  { id: "video-despachos", titulo: "Video: proceso de despachos VALESTORETEAM", tipo: "Video", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1fLdWcdofQp7Rgbh6T31EqLNSNfTM1ySs"), resumen: "Grabación del proceso de despachos.", claves: ["Capacitación interna."] },
  { id: "video-devoluciones", titulo: "Video: logística de devoluciones", tipo: "Video", grupo: "Operación, KPI y novedades", paises: "todos", drive: D("1maHf_4xdwubiC29579vyEC7zIRE2Swp8"), resumen: "Video sobre el manejo de devoluciones.", claves: ["Capacitación interna."] },
  { id: "video-ventas", titulo: "Video: proceso de ventas VALESTORETEAM", tipo: "Video", grupo: "Comercial (solo referencia)", paises: "todos", drive: D("1XmmqZHrMufHFvhEYPfQWx0dAkg5IP6QP"), resumen: "Grabación del proceso de ventas.", claves: ["Referencia para el asistente vendedor."] },

  // Diccionarios
  { id: "dicc-co", titulo: "Diccionario de transportadoras Colombia", tipo: "PDF", grupo: "Diccionarios de transportadoras", paises: "todos", drive: D("1XaWhQlkjkx7zhJumQUYIg3shlLAumcmQ"),
    resumen: "Estados y novedades de Domina, Coordinadora y Envía, y la estructura de direcciones de cada país.", claves: ["Qué responder y qué no en cada novedad.", "Estructura de direcciones de Colombia, Guatemala, Ecuador, República Dominicana y Chile."] },
  { id: "dicc-servientrega", titulo: "Servientrega: significado de estatus y novedades", tipo: "PDF", grupo: "Diccionarios de transportadoras", paises: ["Colombia"], drive: D("1p0fxk-5YF04WcNzKuJFyPYuj3hkulGPK"), resumen: "Estados, movimientos, plazos y novedades de Servientrega.", claves: ["Ver la pestaña Diccionario del agente de Colombia."] },
  { id: "dicc-envia", titulo: "Envía: significado de estatus y novedades", tipo: "PDF", grupo: "Diccionarios de transportadoras", paises: ["Colombia"], drive: D("1Pk_6hM42Btco0Z3QQodGiMwPUfzOLkxd"), resumen: "Estados y novedades de Envía.", claves: ["Ver la pestaña Diccionario del agente de Colombia."] },
  { id: "dicc-coordinadora", titulo: "Coordinadora: significado de estatus y novedades", tipo: "PDF", grupo: "Diccionarios de transportadoras", paises: ["Colombia"], drive: D("1cdjsv7CqNRuDjINLpGMJPG9-sBOp7pp_"), resumen: "Estados y novedades de Coordinadora.", claves: ["Ver la pestaña Diccionario del agente de Colombia."] },
  { id: "dicc-domina", titulo: "Domina: significado de estatus y novedades", tipo: "PDF", grupo: "Diccionarios de transportadoras", paises: ["Colombia"], drive: D("1IlWW9ikOaxJ-rLmLxdbdk4mzXdn3hsX_"), resumen: "Estados y novedades de Domina.", claves: ["Ver la pestaña Diccionario del agente de Colombia."] },
  { id: "dicc-99", titulo: "99 Minutos: significado de estatus y novedades", tipo: "PDF", grupo: "Diccionarios de transportadoras", paises: ["Colombia"], drive: D("1b-G_jonCGd2xbMVGp69Vs83rW0T6fFRQ"), resumen: "Estados numerados y motivos de entrega fallida de 99 Minutos.", claves: ["Ver la pestaña Diccionario del agente de Colombia."] },

  // Cobertura y bases
  { id: "semaforo", titulo: "Semáforo de ciudades (Colombia)", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Colombia"], drive: D("1xJ6OFbYWrXA5Hz-FAydGvYW24_Xp7u-i"),
    resumen: "1.120 ciudades con % de devolución por transportadora (Envía, Servientrega, Coordinadora, 99 Minutos, Domina, Interrapidísimo).", claves: ["Verde hasta 23 %, amarillo 24 a 28 %, rojo desde 29 %.", "646 verdes, 205 amarillas, 216 rojas y 53 sin dato."] },
  { id: "oficinas-co", titulo: "Oficinas de transportadoras (Colombia)", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Colombia"], drive: D("1hd4rglZ1CX6fQiPHxrq2S-ChklAgS2Wy"),
    resumen: "Directorio de oficinas por transportadora para retiro.", claves: ["Solo 31 de 221 puntos de Coordinadora reciben guías con recaudo."] },
  { id: "ruteo", titulo: "Ruteo logístico VALESTORETEAM", archivo: "colombia-unmerco/Ruteo Logístico ValeStoreTeam.xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Colombia"],
    resumen: "Transportadora recomendada, semáforo, tasa de devolución y acción de pago por ciudad.", claves: ["Acciones: contra entrega normal, cobrar flete anticipado, prepago obligatorio, última milla con contra entrega."] },
  { id: "ruteo-csv", titulo: "Ruteo logístico (CSV)", archivo: "colombia-unmerco/RUTEO_LOGISTICO_VALESTORETEAM (1).csv", tipo: "CSV", grupo: "Cobertura y bases", paises: ["Colombia"], resumen: "Misma tabla de ruteo en CSV.", claves: ["Fuente del buscador de Colombia."] },
  { id: "matriz-ca", titulo: "Matriz logística Centroamérica v1", archivo: "centroamerica-GT-HN-CR-NI/Matriz_Logistica_Centroamerica_v1_Actualizada.xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Guatemala", "Honduras"],
    resumen: "Base normalizada de Forza, Cargo Expreso, Moovin, Urbanbox y agencias de Cargo Expreso, con políticas operativas.", claves: ["Política POL-001: retiro en oficina Forza máximo 5 días desde que está disponible.", "Excluye información comercial, financiera y credenciales."] },
  { id: "matriz-hn", titulo: "Matriz logística Honduras (transportadoras activas)", archivo: "centroamerica-GT-HN-CR-NI/MATRIZ_LOGISTICA_HONDURAS_TRANSPORTADORAS_ACTIVAS.xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Honduras"],
    resumen: "Cobertura, ETA, hub y días de Forza, Cargo Expreso, Moovin y Urbanbox en Honduras.", claves: ["CAEX = Cargo Expreso.", "No asumir cobertura de un municipio si el registro exige poblado o colonia."] },
  { id: "coberturas-drop", titulo: "Coberturas Drop (Honduras)", archivo: "centroamerica-GT-HN-CR-NI/COBERTURAS DROP (1) (1).xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Honduras"],
    resumen: "Coberturas de Cargo Expreso, Forza, agencias, Moovin y Urbanbox usadas por Drop.", claves: ["Solo las hojas logísticas sirven a los agentes."], aviso: "Las hojas PAGOS, CF, COLOMBIA y Drop LF tienen datos bancarios, contactos y claves de terceros: no cargarlas a ningún bot." },
  { id: "boxful-gt", titulo: "Cobertura Boxful 2026 (Guatemala)", archivo: "centroamerica-GT-HN-CR-NI/Cobertura Boxful 2026.xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Guatemala"],
    resumen: "Cobertura de Cargo Expreso, Forza, Gintracom, PedidosYa, C807 Express, Ulter y Conecta en Guatemala.", claves: ["Por Drop en Guatemala solo se ofrecen Forza y Cargo Expreso."] },
  { id: "forza-gt", titulo: "Cobertura paqueteras: Forza Guatemala", archivo: "centroamerica-GT-HN-CR-NI/Cobertura Paqueteras (1).xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Guatemala"],
    resumen: "Departamento, municipio, poblado, días de visita y tiempo de entrega de Forza.", claves: ["Incluye servicios mismo día y día siguiente por poblado."] },
  { id: "drop-ni", titulo: "Guía de rutas primarias Drop Nicaragua (US$4,50)", archivo: "centroamerica-GT-HN-CR-NI/Guia_Rutas_Primarias_DROP_4.50 (1).xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Nicaragua"],
    resumen: "Tarifas, zonas, 74 destinos de rutas primarias A y B y guía para ingresar direcciones.", claves: ["US$4,50 hasta 5 kg, 24 horas.", "Contra entrega con comisión del 4 %; monto exacto en córdobas.", "No se transporta dinero, joyas ni efectivo."] },
  { id: "drop-ni-ppt", titulo: "Presentación Drop Nicaragua", archivo: "centroamerica-GT-HN-CR-NI/PPT DROP NICARAGUA (1).pdf", tipo: "PDF", grupo: "Cobertura y bases", paises: ["Nicaragua"],
    resumen: "Presentación comercial de Drop / Boxful en Nicaragua (imágenes).", claves: ["Habla de rutas secundarias a 48 horas y terciarias a 72 horas, sin listar destinos.", "75 % de efectividad y 20 % de devolución son cifras del proveedor."] },
  { id: "cr-distritos", titulo: "Provincia, cantón y distrito de Costa Rica", archivo: "centroamerica-GT-HN-CR-NI/Provincia-Canton-Distrito Costa Rica (6).xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Costa Rica"],
    resumen: "7 provincias, 84 cantones y 491 distritos con código postal.", claves: ["Moovin y WYN cubren todos los distritos válidos (dueño, 2 dic 2026)."] },
  { id: "shalom", titulo: "Agencias Shalom por provincia (Perú)", archivo: "peru/Agencias_Shalom_por_provincia.xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Perú"],
    resumen: "570 agencias Shalom en 117 provincias para retiro en oficina.", claves: ["Fuente: catálogo de Shalom al 19 nov 2026."] },

  // Unmerco y Colombia
  { id: "corte-bodegas", titulo: "Horarios de corte de bodegas Unmerco", archivo: "colombia-unmerco/Pdf_corte_bodegas (2).pdf", tipo: "PDF", grupo: "Unmerco y Colombia", paises: ["Colombia"], texto: true,
    resumen: "Hora de impresión, hora de corte y horario de trabajo de las 46 bodegas de Unmerco en Colombia.", claves: ["Pedido confirmado después del corte sale en el siguiente turno.", "Por ahora solo Colombia tiene horas de corte."] },
  { id: "infografico-bodegas", titulo: "Infográfico de bodegas Unmerco", archivo: "colombia-unmerco/Infográfico_bodegas (1).pdf", tipo: "PDF", grupo: "Unmerco y Colombia", paises: ["Colombia"], texto: true,
    resumen: "46 bodegas y los municipios que cubre cada una con motos propias.", claves: ["Unmerco con bodega en la ciudad: 1 a 2 días hábiles."] },
  { id: "plan-8-dias", titulo: "Plan logístico operativo de 8 días LATAM Unmerco", archivo: "colombia-unmerco/PLAN_LOGISTICO_OPERATIVO_8_DIAS_LATAM_UNMERCO.docx", tipo: "Word", grupo: "Unmerco y Colombia", paises: UNMERCO, texto: true,
    resumen: "Plan de liquidación de 22.251 unidades de baja rotación en 9 bodegas LATAM (junio 2026).", claves: ["Protocolo FEFO obligatorio: lote y vencimiento.", "Auditoría física y zona de liquidación por país."] },
  { id: "baja-rotacion", titulo: "Informe de baja rotación LATAM Unmerco", archivo: "colombia-unmerco/INFORME_BAJA_ROTACION_LATAM_UNMERCO_10-06-2026.xlsx", tipo: "Excel", grupo: "Unmerco y Colombia", paises: UNMERCO,
    resumen: "Inventario de baja rotación por país y bodega (10 jun 2026).", claves: ["Hojas por país: Ecuador, Perú, Guatemala (Gintracom y Boxful), Chile, República Dominicana, Costa Rica (y Boxful) y Venezuela."] },
  { id: "dashboard-unmerco", titulo: "Tablero LATAM Unmerco 2026", archivo: "colombia-unmerco/Dashboard_LATAM_UNMERCO_2026.html", tipo: "Página web", grupo: "Unmerco y Colombia", paises: UNMERCO,
    resumen: "Ventas, entregas y devoluciones de Unmerco por país (enero a mayo de 2026).", claves: ["Su alerta de 20 % de devolución es solo referencia: mandan las metas oficiales."] },
  { id: "vip-dropi", titulo: "Estrategia VIP Dropi Colombia", archivo: "colombia-unmerco/Estrategia_VIP_Dropi_Colombia.pdf", tipo: "PDF", grupo: "Unmerco y Colombia", paises: ["Colombia"], resumen: "Presentación del programa VIP (imágenes).", claves: ["Referencia comercial con impacto logístico."] },
  { id: "vip-unmerco", titulo: "Estrategia VIP Unmerco", archivo: "colombia-unmerco/Estrategia_VIP_Unmerco.pdf", tipo: "PDF", grupo: "Unmerco y Colombia", paises: UNMERCO, resumen: "Presentación del programa VIP de Unmerco (imágenes).", claves: ["Referencia."] },
  { id: "guias-sin-salir", titulo: "Reporte de guías sin salir de bodega (1 al 3 dic 2026)", archivo: "colombia-unmerco/REPORTE DE GUIS SIN SALIR DE BODEGA 01-12-2026 AL 03-12-2026.xlsx", tipo: "Excel", grupo: "Unmerco y Colombia", paises: ["Colombia"], resumen: "Guías creadas que no salieron de la bodega en esos días.", claves: ["Se usa para reclamar a la bodega y medir despacho real."] },
  { id: "reporte-guias-1", titulo: "Reporte de guías de transporte (2 dic 2026)", archivo: "colombia-unmerco/Reporte de Guías de transporte 2026-12-02 16-08-59.xlsx", tipo: "Excel", grupo: "Unmerco y Colombia", paises: ["Colombia"], resumen: "Exportación de guías del 2 de diciembre.", claves: ["Estado por guía."] },
  { id: "reporte-guias-2", titulo: "Reporte de guías de transporte (3 dic 2026)", archivo: "colombia-unmerco/Reporte de Guías de transporte 2026-12-03 13-01-56.xlsx", tipo: "Excel", grupo: "Unmerco y Colombia", paises: ["Colombia"], resumen: "Exportación de guías del 3 de diciembre.", claves: ["Estado por guía."] },

  // Chile (Dropi)
  { id: "cl-condiciones", titulo: "Chile: información y condiciones de transportadoras", archivo: "chile-dropi/Información transportadoras Chile.xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Chile"], drive: D("1Jv4fudYVGXpxGTCiBI9zj0ZkrZyDVGM-"), resumen: "Recaudo máximo, peso, medios de pago e intentos de entrega de Blue Express, Starken, Veloces y Wiilog.", claves: ["Recaudo máximo $150.000 CLP ($100.000 en Veloces).", "Hasta 3 kg (Wiilog 10 kg)."] },
  { id: "cl-cobertura", titulo: "Chile: cobertura con y sin recaudo", archivo: "chile-dropi/Cobertura con y sin recaudo.xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Chile"], drive: D("1P__iZdVsWy2pEeakmPGTSNiNlwNLFi41"), resumen: "354 comunas y qué transportadora llega a cada una.", claves: ["Está en el buscador de cobertura."] },
  { id: "cl-semaforo", titulo: "Chile: semáforo de comunas (entregas)", archivo: "chile-dropi/Semáforo de ciudades (Entregas).xlsx", tipo: "Excel", grupo: "Cobertura y bases", paises: ["Chile"], drive: HOJA("1WGw1FCKRcyDkIZamrxpm7KTib11hs9hBvJr2-0OBhos"), resumen: "% entregado por comuna de Blue Express, Starken y Veloces (13 jul 2026).", claves: ["No dice el período ni cuántos pedidos hay detrás de cada dato."] },
  { id: "cl-tips", titulo: "Chile: tips para solucionar novedades", archivo: "chile-dropi/novedades-y-estados/Tips Novedades.docx", tipo: "Word", grupo: "Operación, KPI y novedades", paises: ["Chile"], drive: D("1qGPXSIIH-OUmtIcHjQPUW_kSEb02Ntgc"), resumen: "Cómo escribir la dirección, los teléfonos y la respuesta a una novedad.", claves: ["Sucursal solo sin recaudo.", "72 horas para responder."] },
  { id: "cl-dicc-blue", titulo: "Blue Express: novedades y estados", archivo: "chile-dropi/novedades-y-estados/Novedades y estados Blue-Express.xlsx", tipo: "Excel", grupo: "Diccionarios de transportadoras", paises: ["Chile"], drive: D("1iDyByabNpsx11N6QA1KGXEzsESFps6wL"), resumen: "Estados y novedades de Blue Express.", claves: ["Ver la pestaña Diccionario del agente de Chile."] },
  { id: "cl-dicc-starken", titulo: "Starken: novedades y estados", archivo: "chile-dropi/novedades-y-estados/Novedades y estados Starken.xlsx", tipo: "Excel", grupo: "Diccionarios de transportadoras", paises: ["Chile"], drive: D("1M4yvF7_u5Q5dBRdfNtw9_p2HN73B5qog"), resumen: "Estados y novedades de Starken.", claves: ["Ver la pestaña Diccionario del agente de Chile."] },
  { id: "cl-dicc-veloces", titulo: "Veloces: novedades y estados", archivo: "chile-dropi/novedades-y-estados/Novedades y estados Veloces.xlsx", tipo: "Excel", grupo: "Diccionarios de transportadoras", paises: ["Chile"], drive: D("1xg9-Qm2Br0qf3NcbdoIv5ijiCC7jjVou"), resumen: "Estados y novedades de Veloces.", claves: ["Ver la pestaña Diccionario del agente de Chile."] },
  { id: "cl-dicc-wiilog", titulo: "Wiilog: novedades y estados", archivo: "chile-dropi/novedades-y-estados/Novedades y estados Wiilog.xlsx", tipo: "Excel", grupo: "Diccionarios de transportadoras", paises: ["Chile"], drive: D("1gnDLG-PexWTXlPrHeFt5VYc5-v6ZRct3"), resumen: "Estados y novedades de Wiilog.", claves: ["Es el mismo diccionario de Veloces."] },
  { id: "cl-cas", titulo: "Dropi: manual del CAS (reclamos a transportadoras)", tipo: "PDF", grupo: "Operación, KPI y novedades", paises: ["Chile"], drive: D("1wwVQ5sQ8PfsFhzEc2cT8jT-UrbCLuJxT"), resumen: "Cómo abrir, seguir y cerrar un reclamo desde Mis Pedidos.", claves: ["Tres motivos: orden sin movimiento, corrección de estado e informar novedad."] },
  { id: "cl-cas-video", titulo: "Dropi: tutorial del CAS", tipo: "Video", grupo: "Operación, KPI y novedades", paises: ["Chile"], drive: D("1u63SoGElI4A9ishxJN9V4zv3XUN1JR04"), resumen: "El mismo proceso del manual, en video.", claves: ["El video dice 48 horas para reabrir y el manual 24: se usa 24."] },

  // Comercial
  { id: "whatsapp-agosto", titulo: "Operación WhatsApp agosto 2026", archivo: "operaciones-reglas-kpi-novedades/Operacion_WhatsApp_Agosto2026_v2.xlsx", tipo: "Excel", grupo: "Comercial (solo referencia)", paises: "todos", resumen: "Resumen por campaña, detalle diario y costo por compra real.", claves: ["Solo referencia para conversión y costo por compra."] },
  { id: "acr", titulo: "Seguimiento al éxito (pauta y registro diario)", archivo: "operaciones-reglas-kpi-novedades/Seguimiento al Exito ACR Descuentos MAYO 2023 (1) (1).xlsx", tipo: "Excel", grupo: "Comercial (solo referencia)", paises: "todos", resumen: "Pauta publicitaria y registro diario con tablero.", claves: ["Referencia comercial."] },
  { id: "checklist", titulo: "Checklist de seguimiento: inicio rápido", archivo: "operaciones-reglas-kpi-novedades/Copia de Checklist Seguimiento - Inicio Rapido.xlsx", tipo: "Excel", grupo: "Comercial (solo referencia)", paises: "todos", drive: HOJA("1h-siOqaWNFUJARRsAZI7VlkxecQ1Z1NBpgLIpSXEhtE"), resumen: "Plan de 6 días: producto, tienda, oferta, creativos, campañas y revisión.", claves: ["Lanzamiento de productos; no es regla logística."] },
];

export function documentosDe(pais: string): Documento[] {
  return DOCUMENTOS.filter((d) => d.grupo !== "Comercial (solo referencia)" && (d.paises === "todos" || d.paises.includes(pais)));
}

export const GRUPOS_DOC = ["Operación, KPI y novedades", "Diccionarios de transportadoras", "Cobertura y bases", "Unmerco y Colombia", "Comercial (solo referencia)"] as const;
