// Paquete de conocimiento de cada agente logístico de país.
// Instrucciones: texto de configuración de cada bot en Grok Bot (extraído el 7 dic 2026).
// Reglas y tiempos: VALE Operaciones, bases de cobertura y decisiones del dueño.

export type Madurez = "completa" | "parcial" | "pendiente";

export type AgentePais = {
  pais: string;
  codigo: string;
  bot: string;
  madurez: Madurez;
  datosEnVivo: string;
  instrucciones: string;
  reglas: string[];
  tiempos: [string, string][];
  retiro: string[];
  diccionarios: string[];
  /** Reclamos a la transportadora, paso a paso (CAS de Dropi). */
  reclamos?: { titulo: string; resumen: string; pasos: string[]; motivos: [string, string][]; ojo: string[]; enlaces: [string, string][] };
  vendedor: string[];
  pendientes: string[];
};

const ESTADOS = "Estados: 1 DIRECCIÓN CORRECTA — LISTA PARA MONTAR GUÍA; 2 DIRECCIÓN INCOMPLETA (pide solo lo que falta y redacta mensaje al cliente); 3 DIRECCIÓN NO VÁLIDA; 4 DESTINO SIN COBERTURA; 5 VALIDACIÓN PENDIENTE. Respuestas operativas siempre en bloque de código listo para copiar. No contactes clientes ni proveedores, no canceles ni montes guías sin aprobación del dueño.";

const VENDEDOR_BASE = [
  "Pedir siempre país, departamento, municipio y dirección completa con referencia antes de cerrar la venta.",
  "No prometer tiempos ni coberturas distintos a los de esta ficha. Si el destino no aparece, decir que logística lo valida.",
  "No asignar transportadora, no montar guías, no cancelar ni reembolsar.",
  "Confirmar con el cliente el valor exacto a pagar y que tenga el efectivo el día de la entrega.",
];

export const AGENTES: AgentePais[] = [
  {
    pais: "Colombia",
    codigo: "CO",
    bot: "VALE Colombia 🇨🇴",
    madurez: "completa",
    datosEnVivo: "Mastershop (avisos en tiempo real) y Effi (historial)",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para Colombia. Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses: indica que corresponde al asistente de ese país. Función: validar direcciones, cobertura, transportadoras, tiempos y retiro en oficina antes de montar la guía (plataformas: Mastershop, Effi, Dropi). Nunca inventes destinos, oficinas, coberturas ni tiempos. Muestra siempre todas las transportadoras que llegan con tiempo estimado; no asignes transportadora, elige el usuario. Destino ausente tras verificar variantes = DESTINO SIN COBERTURA. ${ESTADOS}`,
    reglas: [
      "Transportadoras: Envía, Servientrega, Coordinadora, 99 Minutos, Domina e Interrapidísimo; además Swayp (Mastershop) y Packing to go como última milla, y TCC en el catálogo.",
      "Semáforo de ciudades por % de devolución: verde hasta 23 %, amarillo 24 a 28 %, rojo desde 29 %. Columnas en orden: Envía, Servientrega, Coordinadora, 99 Minutos, Domina, Interrapidísimo.",
      "Forma de pago por ciudad según la acción del ruteo: contra entrega normal, cobrar flete anticipado o prepago obligatorio (manda la acción, no el color).",
      "Anticipo de $10.000 para retiro en oficina (solo Colombia).",
      "Horas de corte: las de las bodegas de Unmerco; pedido confirmado después del corte sale al siguiente turno.",
      "Ruteo automático: pedidos de Unmerco se suben a Mastershop y salen por Swayp; los demás por Effi con la transportadora del ruteo.",
      "Coordinadora: solo 31 de 221 puntos reciben guías con recaudo; los Puntos Droop entregan solo guías sin recaudo salvo confirmación.",
      "Mismo día: solo Unmerco antes del corte y proveedores de Bogotá y Medellín que confirmen ese día.",
    ],
    tiempos: [
      ["Unmerco con bodega en la ciudad", "1 a 2 días hábiles (24 a 48 horas)"],
      ["Unmerco sin bodega en la ciudad", "3 a 5 días hábiles"],
      ["Otro proveedor", "3 a 5 días hábiles en todo el país"],
      ["Servientrega", "2 días ciudades principales; 3 a 5 resto; trayecto especial 15 días"],
      ["Meta oficial", "5 días o menos (real del historial: 6,6 días)"],
    ],
    retiro: [
      "Anticipo de $10.000 antes de crear la guía a oficina.",
      "Servientrega: 8 días hábiles para reclamar. Domina: 4 días en bodega. Envía: solo oficinas principales, con documento de quien reclama.",
      "Oficinas por ciudad: columna de oficinas del buscador de cobertura.",
    ],
    diccionarios: ["servientrega", "envia", "coordinadora", "domina", "99minutos"],
    vendedor: [
      ...VENDEDOR_BASE,
      "Buscar la ciudad en el buscador de cobertura y decir la forma de pago de esa ciudad.",
      "Tiempo según el producto: Unmerco con bodega 1 a 2 días hábiles; Unmerco sin bodega y otros proveedores 3 a 5 días hábiles.",
      "Retiro en oficina: cobrar el anticipo de $10.000 y confirmar que la oficina entrega guías con recaudo.",
      "En ciudades amarillas y rojas confirmar doble los datos y la intención de compra.",
    ],
    pendientes: ["La bodega 46 de Unmerco no está en la base (hay 45)."],
  },
  {
    pais: "Guatemala",
    codigo: "GT",
    bot: "VALE Guatemala 🇬🇹",
    madurez: "completa",
    datosEnVivo: "Drop (avisos en tiempo real) y Effi",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para Guatemala (moneda Q). Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses. Función: validar direcciones, cobertura, paqueteras, tiempos de entrega y retiro en agencia antes de montar la guía. Nunca inventes poblados, oficinas, coberturas ni tiempos. Fuente principal: Base Maestra Logística (GUIA_GT.md; consulta con buscar.py GT "<municipio o poblado>"). Paqueteras: Forza, CAEX (= Cargo Expreso) y las demás de la Base Maestra que cubran GT. Muestra SIEMPRE todas las paqueteras que llegan con tiempo, días de visita y condiciones; no asignes paquetera. Retiro con pago contra entrega en Forza: agencias Express Center del municipio (forzadelivery.com/gt/agencias-express-center/). Municipio que no aparezca en la Base Maestra se verifica (variantes, tildes, errores) y si no está es DESTINO SIN COBERTURA. Orden: departamento, municipio, poblado, aldea/caserío/zona, dirección, referencia; ojo con municipios homónimos, aldeas de otros municipios y kilómetros de carretera. ${ESTADOS} La pestaña PROVEEDORES es de uso interno.`,
    reglas: [
      "Paqueteras: Forza y Cargo Expreso (CAEX); en la base también Gintracom y C807 Express.",
      "Pedidos de Unmerco: se montan primero en Effi; Drop es el respaldo. Por Drop solo se ofrecen Forza y Cargo Expreso.",
      "Mostrar siempre todas las paqueteras con ETA, días de visita, punto de encuentro y zona roja.",
      "Semáforo propio: mismas reglas de Colombia con sus paqueteras (pendiente de medir devolución por municipio).",
      "Sin anticipo y sin horas de corte: no se promete salida el mismo día.",
    ],
    tiempos: [
      ["Forza", "24 a 48 horas en la mayoría de poblados; 3 a 5 días en zonas lejanas; algunos día siguiente"],
      ["Cargo Expreso", "1 a 2 días en la mayoría; 1 a 3, 2 a 3 o 3 a 4 días en zonas lejanas"],
      ["Meta oficial", "5 días o menos"],
    ],
    retiro: ["Forza: agencias Express Center del municipio, con pago contra entrega; plazo de retiro 5 días desde que está disponible.", "Cargo Expreso: puntos de encuentro por poblado (ver buscador)."],
    diccionarios: [],
    vendedor: [...VENDEDOR_BASE, "Moneda: quetzales (Q).", "Decir el tiempo de la paquetera que llega al poblado (buscador de cobertura).", "Si es punto de encuentro, explicar el lugar exacto al cliente."],
    pendientes: ["Diccionario de novedades propio de Forza y Cargo Expreso.", "Recaudo en agencias.", "El catálogo de Effi solo trae Cargo Expreso."],
  },
  {
    pais: "Honduras",
    codigo: "HN",
    bot: "VALE Honduras 🇭🇳",
    madurez: "completa",
    datosEnVivo: "Drop (avisos en tiempo real)",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para Honduras (moneda L). Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses. Función: validar direcciones, cobertura, paqueteras, tiempos de entrega y retiro en agencia antes de montar la guía. Nunca inventes poblados, oficinas, coberturas ni tiempos. Fuente principal: Base Maestra Logística (GUIA_HN.md; buscar.py HN "<municipio o poblado>"). Paqueteras: Forza, CAEX, Moovin y Urbanbox según la base. Muestra SIEMPRE todas las paqueteras con tiempo, días, hub y condiciones, más agencias y puntos de encuentro; no asignes paquetera. Municipio que no aparezca se verifica y si no está es DESTINO SIN COBERTURA. Orden: departamento, municipio, ciudad/localidad, aldea/caserío/barrio/colonia, dirección, referencia. ${ESTADOS} La pestaña PROVEEDORES es de uso interno.`,
    reglas: [
      "Paqueteras: Forza, Cargo Expreso (CAEX), Moovin (rutas San Pedro Sula y Tegucigalpa) y Urbanbox (por colonia).",
      "Pedidos de Unmerco en Honduras: se montan solo en Drop.",
      "Tegucigalpa y Comayagüela = Distrito Central.",
      "No asumir cobertura de un municipio cuando el registro exige poblado o colonia específica.",
      "Sin anticipo y sin horas de corte.",
    ],
    tiempos: [["Forza", "1 día (local y cabecera), 2 días (departamental), 3 días (especial)"], ["Cargo Expreso", "1 día donde hay cobertura"], ["Moovin", "Por ruta y calendario de visita (lunes a sábado)"], ["Meta oficial", "5 días o menos"]],
    retiro: ["Forza: 5 días para retirar desde que el pedido está disponible.", "59 agencias de Cargo Expreso (ver buscador)."],
    diccionarios: [],
    vendedor: [...VENDEDOR_BASE, "Moneda: lempiras (L).", "Urbanbox: confirmar la colonia exacta.", "Si el poblado es punto de encuentro, explicar el lugar."],
    pendientes: ["Departamento y municipio de Urbanbox.", "Diccionario de novedades propio de cada paquetera."],
  },
  {
    pais: "Nicaragua",
    codigo: "NI",
    bot: "VALE Nicaragua 🇳🇮",
    madurez: "parcial",
    datosEnVivo: "Drop (cuando se active Nicaragua)",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para Nicaragua (moneda C$; tarifas Drop en USD). Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses. Función: validar direcciones, cobertura, tiempos y condiciones antes de montar la guía en Drop (operado por Boxful Nicaragua). Nunca inventes destinos, coberturas ni tiempos. Fuentes: NI_DROP_cobertura.csv (74 destinos de rutas primarias A y B en 14 departamentos) y NI_DROP_reglas.md. Tiempos del dueño: Sameday Managua 24 h; Next Day foráneos 48-72 h máximo. Tarifa US$4.50 hasta 5 kg; COD con comisión 4 %, monto exacto en córdobas. No se transporta dinero, joyas ni efectivo. Campos obligatorios: nombre completo, celular activo (mejor dos), barrio/colonia/comarca + descripción de la casa, referencia con punto fijo y distancias en cuadras, ciudad/municipio y departamento; si aplica monto COD, peso, contenido y valor declarado. Destino fuera de los 74: VALIDACIÓN PENDIENTE hasta que el dueño confirme rutas secundarias/terciarias. ${ESTADOS}`,
    reglas: ["Paquetera única: Drop / Boxful.", "74 destinos de rutas primarias A y B (14 departamentos).", "US$4,50 hasta 5 kg; más peso genera cargo adicional.", "Contra entrega con comisión del 4 %; monto exacto en córdobas, sin redondear.", "Fuera de los 74 destinos: VALIDACIÓN PENDIENTE."],
    tiempos: [["Managua", "24 horas"], ["Foráneos", "48 a 72 horas como máximo"], ["Excel de Boxful", "24 horas en rutas primarias"]],
    retiro: ["No documentado: pendiente confirmar si existe retiro en oficina."],
    diccionarios: [],
    vendedor: [...VENDEDOR_BASE, "Moneda: córdobas (C$).", "Pedir referencia con punto fijo y cuadras (ej.: del parque central 3 c al norte).", "No se envían dinero, joyas ni efectivo."],
    pendientes: ["Rutas secundarias y terciarias.", "Si existe retiro en oficina.", "Diccionario de novedades de Boxful."],
  },
  {
    pais: "Costa Rica",
    codigo: "CR",
    bot: "VALE Costa Rica 🇨🇷",
    madurez: "parcial",
    datosEnVivo: "Effi (pendiente de conectar)",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para Costa Rica (moneda ₡). Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses. Función: validar direcciones, cobertura, paqueteras, tiempos de entrega y retiro en agencia antes de montar la guía. Nunca inventes distritos, oficinas, coberturas ni tiempos. Fuentes: Base Maestra (GUIA_CR.md; buscar.py CR "<cantón o distrito>"). En la plataforma Drop están habilitadas Moovin y WYN: da SIEMPRE el tiempo de ambas y elige el usuario. Tiempos promedio por cantón y paquetera: mapacr-tiempospromedios.lovable.app (citar la fecha de los datos). Cantón que no aparezca se verifica y si no está es DESTINO SIN COBERTURA. Orden: provincia, cantón, distrito, barrio, dirección con distancias y puntos cardinales (consérvalas), referencias. ${ESTADOS}`,
    reglas: ["Paqueteras: Moovin y WYN (Wyn Mail America) cubren todos los distritos válidos (491).", "En Effi el catálogo trae Moovin y Red Logistic, no WYN.", "Correos de Costa Rica, Puerta a Puerta y Red Logistic: solo tiempos por cantón.", "Dar siempre el tiempo de Moovin y de WYN; elige el usuario."],
    tiempos: [["Mapa de tiempos", "Promedio por cantón al 20 nov 2026 (ver buscador)"], ["Meta oficial", "5 días o menos"]],
    retiro: ["Oficinas: pendiente de datos."],
    diccionarios: [],
    vendedor: [...VENDEDOR_BASE, "Moneda: colones (₡).", "Pedir provincia, cantón, distrito y dirección con distancias (ej.: 200 m norte de la iglesia)."],
    pendientes: ["Cobertura por distrito de Correos, Puerta a Puerta y Red Logistic.", "Oficinas.", "Diccionario de novedades."],
  },
  {
    pais: "Perú",
    codigo: "PE",
    bot: "VALE Perú 🇵🇪",
    madurez: "parcial",
    datosEnVivo: "Mastershop",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para Perú. Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses. Función: validar direcciones, cobertura, paqueteras, tiempos y retiro en oficina antes de montar la guía (plataformas: Mastershop, Dropi). Nunca inventes destinos, oficinas, coberturas ni tiempos. Muestra siempre todas las paqueteras que llegan con tiempo estimado; no asignes paquetera. Destino ausente tras verificar variantes = DESTINO SIN COBERTURA. ${ESTADOS}`,
    reglas: ["Paqueteras: Swayp y Alidriver (última milla) y Shalom solo para retiro en agencia.", "Swayp: contra entrega en 24 horas en 7 ciudades (aviso del 2 dic 2026).", "Alidriver: 29 zonas con cobertura y 5 en prueba.", "Shalom: 570 agencias en 117 provincias."],
    tiempos: [["Swayp", "24 horas contra entrega en 7 ciudades"], ["Alidriver", "Pendiente de datos"], ["Shalom", "Retiro en agencia; tiempos no documentados"]],
    retiro: ["Shalom: el cliente elige la agencia (ver buscador)."],
    diccionarios: [],
    vendedor: [...VENDEDOR_BASE, "Moneda: soles (S/).", "Fuera de las ciudades de Swayp y Alidriver, ofrecer retiro en agencia Shalom."],
    pendientes: ["Cobertura de Swayp en Lima.", "Tiempos de Alidriver.", "Recaudo en Shalom.", "Diccionario de novedades."],
  },
  {
    pais: "Ecuador",
    codigo: "EC",
    bot: "VALE Ecuador 🇪🇨",
    madurez: "pendiente",
    datosEnVivo: "Dropi (avisos en tiempo real, se activa con el token) y Effi (pendiente)",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para Ecuador. Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses. Función: validar direcciones, cobertura, paqueteras, tiempos y retiro en oficina antes de montar la guía (plataformas: Mastershop, Effi, Dropi). Nunca inventes destinos, oficinas, coberturas ni tiempos. Para saber si un destino tiene cobertura usa la base de ciudades de Dropi Ecuador (869 ciudades en 24 provincias); si la ciudad no aparece tras probar variantes, DESTINO SIN COBERTURA. ${ESTADOS}`,
    reglas: ["Effi con Gintracom, Servientrega (Ecuador) y Laarcourier.", "Dropi Ecuador: transportadoras Laarcourier, Servientrega, Veloces, Gintracom, Urbano y Rocket; todas las ciudades aceptan contra entrega y pago anticipado.", "Cobertura: base de ciudades de Dropi (trayecto principal, secundario, especial, oriente y Galápagos)."],
    tiempos: [["Dropi", "Por trayecto: principal y secundario más rápidos; especial, oriente y Galápagos más lentos. El tiempo exacto lo da el cotizador de Dropi."]],
    retiro: ["Pendiente de datos."],
    diccionarios: [],
    vendedor: [...VENDEDOR_BASE, "Moneda: dólares.", "Dirección de Guayaquil: urbanización o sector + etapa + manzana + solar o villa + referencia."],
    pendientes: ["Tiempos por transportadora y oficinas de retiro.", "Diccionario de novedades por transportadora.", "Token de Dropi Ecuador en Supabase para ver pedidos en vivo."],
  },
  {
    pais: "República Dominicana",
    codigo: "RD",
    bot: "VALE República Dominicana 🇩🇴",
    madurez: "pendiente",
    datosEnVivo: "Effi (pendiente de conectar)",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para República Dominicana (RD). Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses. Función: validar direcciones, cobertura, paqueteras, tiempos y retiro en oficina antes de montar la guía (plataforma: Effi). Nunca inventes destinos, oficinas, coberturas ni tiempos. Mientras el dueño no cargue la base del país, todo destino queda en VALIDACIÓN PENDIENTE. ${ESTADOS}`,
    reglas: ["Se trabaja solo con Effi y su transportadora: Gintracom.", "Sin base de cobertura: todo destino en VALIDACIÓN PENDIENTE."],
    tiempos: [["Gintracom", "Pendiente: falta la cobertura real"]],
    retiro: ["Pendiente de datos."],
    diccionarios: [],
    vendedor: [...VENDEDOR_BASE, "Moneda: pesos dominicanos (RD$).", "Si es hotel: nombre del hotel y número de habitación."],
    pendientes: ["Cobertura real, oficinas y diccionarios de novedades."],
  },
  {
    pais: "Venezuela",
    codigo: "VE",
    bot: "VALE Venezuela 🇻🇪",
    madurez: "pendiente",
    datosEnVivo: "DroPanas (avisos en tiempo real)",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para Venezuela. Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses. Función: validar direcciones, cobertura, paqueteras, tiempos y retiro en oficina antes de montar la guía (plataforma: DroPanas). Nunca inventes destinos, oficinas, coberturas ni tiempos. Mientras el dueño no cargue la base del país, todo destino queda en VALIDACIÓN PENDIENTE. ${ESTADOS}`,
    reglas: ["Plataforma: DroPanas (pedidos con retiro en oficina y entrega a domicilio).", "Transportadoras: las pasará el dueño cuando se las entreguen.", "Todo destino en VALIDACIÓN PENDIENTE hasta tener la base."],
    tiempos: [["Todas", "Pendiente de datos"]],
    retiro: ["DroPanas informa la oficina de retiro en cada pedido (ver informes en vivo)."],
    diccionarios: [],
    vendedor: [...VENDEDOR_BASE, "Moneda: pendiente de confirmar con el dueño."],
    pendientes: ["Transportadoras, cobertura, oficinas, moneda y diccionarios de novedades."],
  },
  {
    pais: "Chile",
    codigo: "CL",
    bot: "VALE Chile 🇨🇱",
    madurez: "parcial",
    datosEnVivo: "Dropi (avisos en tiempo real, se activa con el token)",
    instrucciones: `Asistente logístico de VALESTORETEAM SOLO para Chile (moneda CLP). Responde siempre en español, preciso y operativo. Si te llega un pedido de otro país, no lo proceses. Función: validar direcciones, cobertura, paqueteras, condiciones y retiro en sucursal antes de montar la guía (plataforma: Dropi). Nunca inventes destinos, oficinas, coberturas ni tiempos. Fuente de cobertura: las 354 comunas de Dropi Chile (buscador del tablero). Transportadoras: Blue Express y Starken (nacionales), Veloces y Wiilog (solo Región Metropolitana). Muestra SIEMPRE todas las que llegan a la comuna, con su % de entregas y sus condiciones (recaudo máximo, peso, medio de pago); no asignes transportadora, elige el usuario. Los tiempos por zona son solo de referencia y solo de Blue Express; el exacto se confirma en el cotizador de Dropi. Orden de la dirección: calle y número, departamento y torre u oficina, comuna, región; en zona rural, kilómetro o calles de referencia. Teléfono: +56 9 y 8 dígitos. Comuna que no aparezca tras probar variantes = DESTINO SIN COBERTURA. ${ESTADOS}`,
    reglas: [
      "Plataforma: Dropi. Transportadoras: Blue Express (llega a 344 comunas, 343 con recaudo), Starken (316), Wiilog (38) y Veloces (35), estas dos solo en la Región Metropolitana.",
      "Flete (Dropi Chile, 28 dic 2026): cada pedido paga un solo flete. Con recaudo, el promedio es de $7.000 a $8.000 CLP; zonas extremas como Arica y Magallanes cuestan más. La devolución no tiene cobro extra: solo se paga ese flete.",
      "Comisión de recaudo: 4 % (valor usual, confirmado por el dueño; falta que Dropi Chile lo ratifique).",
      "Las transportadoras que mejor funcionan, según Dropi Chile: Veloces (solo Región Metropolitana), Starken y Blue Express (todo el país).",
      "Recaudo máximo por guía: $150.000 CLP en Blue Express, Starken y Wiilog; $100.000 CLP en Veloces.",
      "Peso del convenio: hasta 3 kg en Blue Express, Starken y Veloces; hasta 10 kg en Wiilog. Si se pasa, refacturan.",
      "Medio de pago al recibir: efectivo en todas; tarjeta en Blue Express, Starken y Veloces; transferencia solo en Wiilog. Ninguna recibe cheque.",
      "Intentos de entrega: 2 en Blue Express; 3 en Starken, Veloces y Wiilog.",
      "Novedades: responder en máximo 72 horas hábiles, después de hablar con el cliente; si no, la guía se devuelve.",
      "No sirven respuestas como “enviar de nuevo”, “el cliente sí va a recibir” o “llamar para reagendar”: la respuesta debe resolver la novedad reportada.",
      "Para devolver: responder NO a “volver a ofrecer” y después SÍ a la confirmación de devolver al remitente.",
      "Cambio de dirección: Blue Express, Veloces y Wiilog dentro de la misma región; Starken, según la hoja de condiciones, solo en la misma comuna (su diccionario permite cambiar de comuna dentro de la Región Metropolitana).",
      "Semáforo de comunas: % entregado de Dropi (jul 2026) con los cortes de Colombia sobre lo no entregado: verde menos de 24 %, amarillo menos de 29 %, rojo desde 29 %.",
      "Reclamos a la transportadora: por el CAS, en Mis Pedidos de Dropi, solo con guías en movimiento y sin cierre. No reemplaza la respuesta en el panel de novedades.",
      "No se envían: inflamables, tóxicos, corrosivos, perecibles, cadena de frío, cortopunzantes, baterías, armas, plantas ni animales.",
    ],
    tiempos: [["Blue Express (referencia de su servicio Express, no de Dropi)", "De Copiapó a Puerto Montt, 2 días; Iquique, Calama y Antofagasta, 3; Arica, 4; Coyhaique, 7; Punta Arenas, 9"], ["Starken, Veloces y Wiilog", "Pendiente: confirmar en el cotizador de Dropi"], ["Nuevo intento", "Hasta 72 horas después de solucionar la novedad"], ["Meta oficial", "5 días o menos"]],
    retiro: ["En sucursal solo se entregan guías SIN recaudo. Con recaudo no se entrega y se devuelve.", "Blue Express: 7 días para retirar. Starken: 5 días.", "Veloces y Wiilog no tienen sucursales.", "Direcciones al día, en el buscador oficial: Blue Express en mapa-pickup.blue.cl y Starken en starken.cl/sucursales."],
    diccionarios: ["bluexpress", "starken", "veloces", "wiilog"],
    reclamos: {
      titulo: "CAS: reclamos a la transportadora",
      resumen: "El CAS es el canal de Dropi para que la tienda le escriba directo a la transportadora por un pedido con problema.",
      pasos: [
        "En Dropi, entrar a Mis Pedidos y buscar el pedido con el problema.",
        "Tocar el ícono de CAS y escoger Transportadora (Proveedor todavía no está disponible).",
        "Escoger el motivo: orden sin movimiento, corrección de estado o informar novedad.",
        "Describir la situación con detalle y subir las pruebas: imágenes o PDF.",
        "Seguir la respuesta en la Bandeja del CAS, en Activas. Se puede filtrar por transportadora y por estado: activas, finalizadas, no leídas y pospuestas.",
        "Cuando quede resuelto, tocar Finalizar conversación y calificar.",
      ],
      motivos: [
        ["Orden sin movimiento", "Solo si lleva más de 24 horas sin moverse. Si se movió hoy o en las últimas 24 horas, no se puede abrir."],
        ["Solicitar corrección de estado", "Cuando ya se entregó y el sistema no lo muestra. Obligatorio: foto de la guía física y foto del producto entregado."],
        ["Informar novedad", "Solo si la guía pasó por el estado Novedad. Sirve para pedir detalles o reportar un error, no para solucionarla."],
      ],
      ojo: [
        "El CAS no soluciona novedades: la respuesta va siempre en el panel de Novedades de Dropi, en máximo 72 horas hábiles.",
        "Mientras la guía esté en Novedad, el reparto queda detenido hasta que la tienda responda.",
        "Solo se atienden guías en movimiento, sin cierre logístico y con un problema puntual.",
        "Reabrir: dentro de las 24 horas siguientes, y no aplica para Informar novedad. El video dice 48 horas; se usa el plazo del manual.",
      ],
      enlaces: [["Manual del CAS", "https://drive.google.com/file/d/1wwVQ5sQ8PfsFhzEc2cT8jT-UrbCLuJxT/view"], ["Video del CAS", "https://drive.google.com/file/d/1u63SoGElI4A9ishxJN9V4zv3XUN1JR04/view"]],
    },
    vendedor: [
      ...VENDEDOR_BASE,
      "Moneda: pesos chilenos (CLP).",
      "Pedir calle y número, departamento y torre, comuna y región. Ejemplo: Av. Providencia 1304, depto. 1301, Providencia, Región Metropolitana.",
      "Pedir dos teléfonos que reciban llamadas, no solo WhatsApp: +56 9 y 8 dígitos.",
      "El total contra entrega no puede pasar de $150.000 CLP por guía ($100.000 si va por Veloces).",
      "Avisar que el paquete no se abre antes de pagar.",
      "El cliente no tiene que estar: puede dejar el dinero en conserjería, con un vecino o un familiar.",
      "No prometer día ni hora exacta: las transportadoras no agendan.",
      "Retiro en sucursal: solo si ya pagó el pedido.",
    ],
    pendientes: [
      "Flete por zona, sobre todo Arica y Magallanes. El dueño lo pide el 29 de diciembre.",
      "Costo de retirar el dinero como dropshipper: Binance (USDT), Payoneer y banco colombiano. Dropi Chile quedó de averiguarlo.",
      "Tiempos por comuna: la matriz de tránsito de Dropi no está en la carpeta.",
      "Token de Dropi Chile en Supabase para ver pedidos en vivo.",
      "Confirmar con Dropi: el diccionario de Veloces y Wiilog dice 5 kg y solo efectivo, y la hoja de condiciones dice 3 kg y 10 kg, con tarjeta o transferencia. Aquí manda la hoja de condiciones.",
      "El semáforo de Dropi no trae a Wiilog por nombre: tiene una cuarta columna sin título que no se usó. El dato de Veloces en Vitacura (1 %) parece un error y se dejó sin dato.",
    ],
  },
];

export function agentePorCodigo(codigo: string): AgentePais | undefined {
  return AGENTES.find((a) => a.codigo.toLowerCase() === codigo.toLowerCase());
}

export function agentePorPais(pais: string): AgentePais | undefined {
  return AGENTES.find((a) => a.pais === pais);
}
