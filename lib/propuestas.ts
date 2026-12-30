// Propuesta logística de cada país por plataforma. Cifras copiadas de la propuesta comercial de cada una; Drop, de lo que confirmó VALESTORETEAM.

export type Fila = [string, string];
export type Tabla = { columnas: string[]; filas: string[][]; nota?: string };
export type Transporta = { nombre: string; logo?: string; servicio: string; flete: Tabla; recaudo?: Tabla; filas: Fila[]; peso: string[]; paga?: string[] };
export type Propuesta = {
  id: "effi" | "drop";
  plataforma: string;
  logo: string;
  fuente: string;
  /** Lo que se decide de un vistazo; con dos plataformas sirve para compararlas. */
  resumen: Fila[];
  impuestos?: string;
  transportadoras: Transporta[];
  descuentos?: { filas: Fila[]; redondeo: string };
  bodega?: Fila[];
  pagos: Fila[];
};
export type PropuestaPais = { pais: string; moneda: string; propuestas: Propuesta[]; pendientes: string[]; ejemplo?: { titulo: string; columnas: string[]; filas: string[][]; nota: string }; prohibidoExtra?: { texto: string; enlaces: [string, string][] } };

const LOGO = (x: string) => `/transportadoras/${x}.webp`;
const EFFI = { id: "effi", plataforma: "Effi", logo: LOGO("plataforma-effi") } as const;
const pagosEffi = (cerca: string, lejos: string): Fila[] => [
  ["Cuándo queda disponible el dinero", "al instante, cuando la guía queda entregada o devuelta"],
  ["Cuándo lo consignan", "de lunes a sábado, también en festivos"],
  ["Retiro a un banco de Colombia, Ecuador, República Dominicana, Guatemala o Costa Rica", cerca],
  ["Retiro a un banco de cualquier otro país", lejos],
  ["Otras formas", "Payoneer y PayPal. La propuesta no dice cuánto cuestan"],
];
const VOLUMEN = (cm: string) => `Se cobra el mayor entre el peso de la báscula y el del tamaño: ${cm}.`;
const CM6000 = VOLUMEN("largo × alto × ancho en centímetros, dividido entre 6.000");

export const PROPUESTAS: Record<string, PropuestaPais> = {
  colombia: {
    pais: "Colombia", moneda: "pesos colombianos", pendientes: [],
    prohibidoExtra: { texto: "Interrapidísimo no recibe líquidos, ropa militar, dinero en efectivo ni animales, y solo entrega en el casco urbano: no llega a veredas, kilómetros de carretera, cárceles ni bases militares. Si vende un producto líquido, no lo despache por ahí. Servientrega no entrega en veredas, parcelaciones ni corregimientos, salvo que el destinatario sea una empresa o que en ese municipio las direcciones sean así.", enlaces: [["Manual de Envía", "https://effi.com.co/TXMl833l"], ["Manual de Servientrega", "https://effi.com.co/rReSWw0x"]] },
    propuestas: [{
      ...EFFI, fuente: "propuesta comercial de Effi del 1 de septiembre de 2026",
      resumen: [
        ["Transportadoras", "Envía, Domina, Interrapidísimo, Servientrega, Coordinadora y TCC"],
        ["Flete más bajo de 1 kg", "Interrapidísimo: $7.900 local, $11.600 regional. Nacional: Domina, $16.700, hasta 3 kg"],
        ["Recaudo", "3,5 % en casi todas; Interrapidísimo, 5 %"],
        ["Si el pedido se devuelve", "paga la ida y el seguro. Interrapidísimo, Servientrega y TCC cobran también el recaudo; Coordinadora cobra ida y regreso, salvo que pague su seguro de devolución gratis"],
        ["Descuento por volumen", "desde 100 guías al mes"],
        ["Retiro del dinero", "$4.400 a Colombia"],
      ],
      transportadoras: [
        { nombre: "Envía", logo: LOGO("envia"), servicio: "Paquete terrestre: de 1 a 8 kg, una caja por guía y máximo 45 cm por lado",
          flete: { columnas: ["Peso", "Urbano", "Regional", "Nacional"], filas: [["1 kg", "$9.100", "$11.600", "$16.800"], ["2 kg", "$11.300", "$14.000", "$19.300"], ["3 kg", "$13.500", "$16.400", "$21.700"], ["4 kg", "$15.700", "$18.800", "$24.100"], ["5 kg", "$17.900", "$21.300", "$26.500"], ["6 kg", "$20.100", "$23.700", "$28.900"], ["7 kg", "$22.300", "$26.100", "$31.300"], ["8 kg", "$24.500", "$28.500", "$33.800"]] },
          recaudo: { columnas: ["Valor a recaudar", "Comisión", "Mínimo urbano", "Mínimo regional y nacional"], filas: [["Hasta $49.999", "3,5 %", "$2.500", "$3.000"], ["$50.000 a $100.999", "3,5 %", "$3.000", "$3.500"], ["$101.000 a $200.999", "3,5 %", "$3.500", "$4.000"], ["$201.000 a $500.999", "3,3 %", "$6.000", "$7.000"], ["$501.000 a $800.999", "3,2 %", "$14.000", "$16.000"], ["$801.000 a $2.000.000", "3 %", "$20.000", "$24.000"]] },
          filas: [["Seguro", "gratis hasta $10.000 declarados; por encima, 1 %"], ["Manejo extra con recaudo", "$3.000"], ["Máximo asegurado", "$500.000; en cajas desde 25 kg, $5.000.000 por caja"], ["Recaudo", "solo en efectivo, máximo $3.501.810. Los porcentajes están en la tabla"], ["Si se devuelve", "paga la ida y el seguro. No paga recaudo ni regreso"]],
          peso: [VOLUMEN("largo × alto × ancho en metros, por 222 hasta 8 kg y por 400 de 9 a 200 kg"), "Si pasa de 8 kg o de 45 cm por lado, va como mercancía terrestre: cobra mínimo 25 kg, con flete mínimo de $17.200 urbano, $19.900 regional y $27.200 nacional, y valor declarado mínimo de $530.000."] },
        { nombre: "Domina", logo: LOGO("domina"), servicio: "Paquete de última milla: de 1 a 8 kg",
          flete: { columnas: ["Peso", "Urbano", "Regional", "Nacional", "Zonal", "Especial"], filas: [["Hasta 3 kg", "$9.300", "$13.100", "$16.700", "$32.900", "$43.100"], ["3,1 a 5 kg", "$15.000", "$18.900", "$24.500", "$44.300", "$57.000"], ["5,1 a 8 kg", "$20.500", "$24.700", "$29.900", "$55.700", "$70.900"], ["Kilo de más", "$1.200", "$1.500", "$1.500", "$1.500", "$1.500"]] },
          filas: [["Seguro", "gratis hasta $100.000 declarados; por encima, 1 %"], ["Máximo asegurado", "$2.500.000"], ["Recaudo", "3,5 % hasta $165.000; 2,5 % hasta $2.500.000. Mínimo $3.500"], ["Si se devuelve", "paga la ida y el seguro. No paga recaudo ni regreso"]],
          peso: [VOLUMEN("largo × alto × ancho en centímetros, dividido entre 5.000"), "Siempre redondea al kilo de arriba."] },
        { nombre: "Interrapidísimo", servicio: "Mensajería expresa: de 1 a 5 kg. De 6 kg en adelante, Rapicarga (1.103 municipios) o Rapicarga Terrestre (6 a 30 kg, 134 municipios)",
          flete: { columnas: ["Peso", "Local", "Regional", "Nacional metropolitano", "Nacional municipal", "Difícil acceso", "Veredas"], filas: [["Primer kilo", "$7.900", "$11.600", "$17.600", "$20.000", "$44.300", "$125.800"], ["Kilo de más, trayecto A", "$3.800", "$4.400", "$4.900", "$4.900", "$19.300", "$21.800"], ["Kilo de más, trayecto B", "", "$5.900", "$6.100", "$6.100", "$24.800", ""], ["Kilo de más, trayecto C", "", "$7.700", "$8.000", "$8.000", "$31.500", ""], ["Kilo de más, trayecto D", "", "", "$9.200", "$9.200", "", ""]], nota: "Desde Medellín, van como regional Cali, Pereira, Manizales y los pueblos de Antioquia, menos Anorí." },
          filas: [["Seguro", "2 % del valor declarado; con recaudo, del valor a recaudar"], ["Valor mínimo a declarar", "$45.000 hasta 2 kg; $60.000 hasta 5 kg; $75.000 de ahí en adelante; $120.000 en Rapicarga Terrestre"], ["Máximo asegurado", "$8.754.525"], ["Recaudo", "$2.500 fijos de $25.000 a $50.000; 5 % desde $50.001. Solo en efectivo"], ["Valor mínimo a recaudar", "$45.000 hasta 2 kg; $60.000 de 3 a 5 kg; $75.000 en Rapicarga Terrestre"], ["Si se devuelve", "paga la ida, el seguro y también el recaudo. No paga regreso"]],
          peso: [CM6000] },
        { nombre: "Servientrega", logo: LOGO("servientrega"), servicio: "Mensajería Premier: de 1 a 28 kg. Intenta llamar al cliente antes de la visita y redirecciona sin costo",
          flete: { columnas: ["Peso", "Urbano", "Zonal", "Nacional", "Capital", "Territorial", "Especial"], filas: [["1 kg", "$10.500", "$17.000", "$19.400", "$19.400", "$22.600", "$56.500"], ["Kilo de más", "$3.000", "$3.800", "$4.400", "$4.400", "$4.900", "$8.900"]], nota: "En cajas cobra mínimo 3 kg siempre." },
          filas: [["Seguro", "1 % del valor declarado, mínimo $500; con recaudo, del valor a recaudar"], ["Máximo asegurado", "$2.400.000 con recaudo; $300.000.000 sin recaudo"], ["Recaudo", "3,5 %, mínimo $4.500. En efectivo, hasta $2.000.000; por transferencia, sin límite"], ["Si se devuelve", "paga la ida, el seguro y también el recaudo. No paga regreso"]],
          peso: [VOLUMEN("largo × alto × ancho en metros, por 222")] },
        { nombre: "Coordinadora", logo: LOGO("coordinadora"), servicio: "Paqueteo, desde 1 kg",
          flete: { columnas: ["Peso", "Local", "Regional", "Nacional, zonal y otros", "Especial"], filas: [["1 a 2 kg", "$9.600", "$12.100", "$20.400", "$62.700"], ["3 a 5 kg", "$17.300", "$20.900", "$28.300", "$97.700"], ["6 a 10 kg", "$21.600", "$27.300", "$42.700", "$178.900"], ["11 a 15 kg", "$23.600", "$29.500", "$45.900", "$192.400"], ["16 a 30 kg", "$26.100", "$33.100", "$51.600", "$215.400"], ["Kilo de más, 30 a 49 kg", "$700", "$800", "$1.300", "$6.200"], ["50 kg", "$38.100", "$47.300", "$77.300", "$337.900"], ["Kilo de más, desde 50 kg", "$700", "$800", "$1.500", "$6.800"]] },
          filas: [["Seguro", "gratis hasta $100.000 declarados; por encima, 1 %. Puede declarar un valor distinto al que recauda"], ["Máximo asegurado", "$10.000.000"], ["Recaudo", "3,5 %, mínimo $4.450. En efectivo, hasta $2.000.000; por medios digitales, hasta lo que permita el banco del cliente"], ["Devolución gratis", "un seguro de $1.150 por guía a zona local, regional, nacional o zonal, y de $3.220 a otras y especiales. Con él, el regreso no se cobra"], ["Si se devuelve", "paga la ida y el regreso, cada uno con su flete y su seguro. No paga recaudo"]],
          peso: [VOLUMEN("largo × alto × ancho en metros, por 400")] },
        { nombre: "TCC", servicio: "Mensajería: de 1 a 5 kg. Paquetería: de 6 a 80 kg",
          flete: { columnas: ["Peso", "Urbano", "Regional y nacional", "Zonal"], filas: [["1 kg", "$15.900", "$16.500", "$23.100"], ["2 kg", "$18.100", "$18.700", "$28.500"], ["3 kg", "$23.600", "$24.200", "$33.900"], ["4 kg", "$24.400", "$24.900", "$34.800"], ["5 kg", "$24.800", "$25.400", "$36.600"]] },
          filas: [["Seguro", "1 % del valor declarado, mínimo $1.000, hasta $5.200.000"], ["Recaudo", "3,5 %, mínimo $3.500, hasta $1.800.000"], ["Si se devuelve", "paga la ida, el seguro y también el recaudo. No paga regreso"]],
          peso: [VOLUMEN("largo × alto × ancho en metros, por 400"), "Si pasa de 5 kg va como mercancía, con un mínimo a cobrar. La propuesta dice 30 kg en una página y 25 en otra."] },
      ],
      descuentos: { filas: [["1 a 99 guías", "sin descuento"], ["100 a 299", "10 %"], ["300 a 1.499", "15 %"], ["1.500 a 4.499", "20 %"], ["4.500 o más", "25 %"]], redondeo: "a los $100 de arriba" },
      bodega: [["Recibir y etiquetar la mercancía", "sin costo"], ["Alistar cada pedido", "$2.200 hasta 5 unidades y $400 por cada una de más. Se cobra también si el pedido se devuelve"], ["Guardar lo que no se mueve", "$18.000 al mes por cada 0,25 m³, después de 30 días. Cuenta como quieta la referencia con menos de 30 guías al mes"], ["Empaque", "papel burbuja $1.000 por m²; cartón corrugado $2.000 por m²"], ["Tareas extra", "$10.000 la hora"]],
      pagos: pagosEffi("$4.400", "$154.000"),
    }],
  },
  ecuador: {
    pais: "Ecuador", moneda: "dólares", pendientes: ["Dropi"],
    propuestas: [{
      ...EFFI, fuente: "propuesta comercial de Effi del 5 de diciembre de 2026",
      impuestos: "A todos estos precios se les suma el IVA.",
      resumen: [
        ["Transportadoras", "Gintracom, Servientrega y Laarcourier"],
        ["Flete nacional", "Gintracom US$4,76 hasta 5 kg; Servientrega US$4,79 hasta 2 kg"],
        ["Recaudo", "Gintracom 3 %; Servientrega y Laarcourier 4 %"],
        ["Si el pedido se devuelve", "Gintracom cobra la ida y el seguro; Servientrega suma el recaudo; Laarcourier suma US$1 por el regreso"],
        ["Descuento por volumen", "desde 120 guías al mes"],
        ["Retiro del dinero", "US$1 a Ecuador o Colombia"],
      ],
      transportadoras: [
        { nombre: "Gintracom", logo: LOGO("gintracom"), servicio: "Paquete terrestre: de 1 a 5 kg",
          flete: { columnas: ["Peso", "Local", "Local especial", "Provincial", "Provincial especial", "Nacional", "Nacional especial"], filas: [["1 a 5 kg", "US$2,74", "US$3,46", "US$4,04", "US$4,76", "US$4,76", "US$5,48"]], nota: "Si el cliente recoge en la bodega, no hay flete: solo se cobra el alistamiento." },
          filas: [["Seguro", "1 % del valor declarado"], ["Máximo asegurado", "US$1.000"], ["Recaudo", "3 %, mínimo US$1,50. En efectivo o por medios electrónicos, hasta US$1.000"], ["Si se devuelve", "paga la ida y el seguro. No paga recaudo ni regreso"]],
          paga: ["Perdido o robado: 80 % del valor declarado", "Mala gestión de la transportadora: 30 %", "Llega en mal estado: 30 %", "Pide la factura registrada ante la entidad de control"], peso: [CM6000] },
        { nombre: "Servientrega", logo: LOGO("servientrega"), servicio: "Mercancía Premier: de 2 a 50 kg",
          flete: { columnas: ["Peso", "Local", "Cantonal", "Provincial", "Nacional", "Especial"], filas: [["1 a 2 kg", "US$2,82", "US$4,00", "US$4,44", "US$4,79", "US$6,66"], ["Kilo de más", "US$0,53", "US$0,73", "US$0,79", "US$0,98", "US$1,33"]] },
          filas: [["Seguro", "gratis hasta US$30 declarados; por encima, 1 %"], ["Máximo asegurado", "US$1.000. Con recaudo, el valor declarado es el mismo que se recauda"], ["Recaudo", "4 %, mínimo US$1,50, hasta US$1.000"], ["Si se devuelve", "paga la ida, el seguro y también el recaudo. No paga regreso"]],
          paga: ["Hasta US$30 declarados: el valor declarado", "Por encima: el valor declarado menos el 10 %"], peso: [CM6000] },
        { nombre: "Laarcourier", logo: LOGO("laarcourier"), servicio: "Carga liviana: de 2 a 50 kg",
          flete: { columnas: ["Peso", "Urbano", "Principal", "Secundaria", "Especial", "Oriente"], filas: [["1 a 2 kg", "US$2,94", "US$3,79", "US$4,20", "US$4,46", "US$5,92"], ["Kilo de más", "US$0,59", "US$0,84", "US$0,93", "US$1,06", "US$1,73"]] },
          filas: [["Seguro", "1 % del valor declarado"], ["Máximo asegurado", "US$1.000. Con recaudo, el valor declarado es el mismo que se recauda"], ["Recaudo", "4 %, mínimo US$2, hasta US$1.000"], ["Si se devuelve", "paga la ida, el seguro, el alistamiento y US$1 por el regreso. No paga recaudo"]],
          paga: ["El valor declarado menos el 10 %"], peso: [CM6000] },
      ],
      descuentos: { filas: [["0 a 119 guías", "sin descuento"], ["120 a 599", "10 %"], ["600 a 1.199", "15 %"], ["1.200 a 1.799", "20 %"], ["1.800 o más", "25 %"]], redondeo: "" },
      bodega: [["Ciudades con bodega", "Quito y Guayaquil"], ["Recibir y etiquetar la mercancía", "sin costo"], ["Alistar cada pedido", "US$1,10 hasta 5 unidades y US$0,15 por cada una de más"], ["Guardar lo que no se mueve", "US$6 por cada 0,25 m³, después de 30 días sin despachos"], ["Empaque", "papel burbuja US$0,25 por m²; cartón corrugado US$0,50 por m²"], ["Tareas extra", "US$6 la hora"]],
      pagos: pagosEffi("US$1", "US$35"),
    }],
  },
  "republica-dominicana": {
    pais: "República Dominicana", moneda: "pesos dominicanos", pendientes: [],
    propuestas: [{
      ...EFFI, fuente: "propuesta comercial de Effi del 12 de junio de 2026",
      impuestos: "El recaudo ya incluye impuestos. A la bodega se le suma el ITBIS (18 %).",
      resumen: [["Transportadora", "Gintracom"], ["Flete, de 1 a 5 kg", "RD$286 provincial y RD$358 nacional"], ["Recaudo", "3 %, mínimo RD$60"], ["Si el pedido se devuelve", "paga la ida, el seguro y el alistamiento"], ["Descuento por volumen", "desde 120 guías al mes"], ["Retiro del dinero", "RD$62 más 0,18 % a República Dominicana o Colombia"]],
      transportadoras: [{ nombre: "Gintracom", logo: LOGO("gintracom"), servicio: "Paquete terrestre: de 1 a 5 kg",
        flete: { columnas: ["Peso", "Provincial", "Provincial especial", "Nacional", "Nacional especial"], filas: [["1 a 5 kg", "RD$286", "RD$329", "RD$358", "RD$400"]], nota: "Si el cliente recoge en la bodega, no hay flete: solo se cobra el alistamiento." },
        filas: [["Seguro", "1 % del valor declarado"], ["Máximo asegurado", "RD$60.000"], ["Recaudo", "3 %, mínimo RD$60, hasta RD$60.000"], ["Si se devuelve", "paga la ida, el seguro y el alistamiento. No paga recaudo ni regreso"]],
        paga: ["Perdido o dañado en ruta: 80 % del valor declarado", "Mala gestión de la transportadora: 30 %", "Devolución que regresa en mal estado: 30 %", "Pide la factura registrada ante la entidad de control"],
        peso: ["Máximo 5 kg.", "Máximo 45 cm de largo, 35 cm de ancho y 35 cm de alto: van en moto."] }],
      descuentos: { filas: [["0 a 119 guías", "sin descuento"], ["120 a 599", "10 %"], ["600 a 1.199", "15 %"], ["1.200 a 1.799", "20 %"], ["1.800 o más", "25 %"]], redondeo: "al peso de arriba" },
      bodega: [["Alistar cada pedido", "RD$66 más ITBIS. Se cobra también si el pedido se devuelve"], ["Guardar lo que no se mueve", "RD$330 más ITBIS al mes por cada 0,25 m³, después de 30 días. Cuenta como quieta la referencia con menos de 30 guías al mes"], ["Tareas extra", "RD$1.700 más ITBIS el día"]],
      pagos: [...pagosEffi("RD$62 más 0,18 % de lo que retire", "RD$2.170 más 0,18 % de lo que retire"), ["Hora para pedirlo", "antes de las 9 a. m. sale ese día; después, al día siguiente"], ["Pasar saldo entre billeteras de Effi", "sin costo"]],
    }],
  },
  guatemala: {
    pais: "Guatemala", moneda: "quetzales", pendientes: ["Dropi"],
    ejemplo: { titulo: "Un pedido de Q300 contra entrega, con menos de 600 guías al mes", columnas: ["", "Effi", "Drop"], filas: [
      ["Entregado en la capital: flete más recaudo", "Q41,50", "Q47"], ["Entregado fuera de la capital: flete más recaudo", "Q47,50", "Q47"], ["Devuelto de la capital", "Q29,50", "Q35"], ["Devuelto de fuera de la capital", "Q35,50", "Q35"], ["Retirar Q3.000", "Q8 a un banco", "Q101,70 en cripto"],
    ], nota: "No incluye bodega ni publicidad. En Drop también hay retiro por transferencia, y lo que cobra depende del banco." },
    propuestas: [
      { ...EFFI, fuente: "propuesta comercial de Effi del 18 de septiembre de 2026", impuestos: "El flete ya incluye impuestos.",
        resumen: [["Transportadora", "Cargo Expreso"], ["Flete", "Q29,50 en la capital y Q35,50 fuera, de 1 a 22 kg"], ["Recaudo", "4 %"], ["Seguro", "gratis hasta Q700; por encima, 2 % de todo el valor declarado"], ["Si el pedido se devuelve", "paga la ida y el seguro, si aplica, después de 3 visitas"], ["Descuento por volumen", "10 % desde la primera guía"], ["Retiro del dinero", "Q8 a Guatemala o Colombia"]],
        transportadoras: [{ nombre: "Cargo Expreso", logo: LOGO("cargo-expreso"), servicio: "Un solo precio de 1 a 22 kg, con 3 visitas al cliente",
          flete: { columnas: ["Guías al mes", "En la capital", "Fuera de la capital"], filas: [["0 a 599", "Q29,50", "Q35,50"], ["600 a 1.799", "Q28,00", "Q33,50"], ["1.800 a 4.199", "Q26,00", "Q31,50"], ["4.200 o más", "Q24,50", "Q29,50"]], nota: "La primera fila la calculamos nosotros con el descuento del 10 %: la propuesta solo muestra las otras tres." },
          filas: [["Seguro", "gratis hasta Q700 declarados; por encima, 2 % de todo el valor declarado"], ["Máximo asegurado", "Q23.000"], ["Recaudo", "4 %, hasta Q5.000"], ["Si se devuelve", "paga la ida y el seguro. No paga regreso"]],
          peso: [VOLUMEN("largo × alto × ancho en centímetros, dividido entre 5.000"), "Siempre redondea al kilo de arriba.", "Máximo 50 kg, y que largo, alto y ancho no sumen más de 200 cm."] }],
        descuentos: { filas: [["0 a 599 guías", "10 %"], ["600 a 1.799", "15 %"], ["1.800 a 4.199", "20 %"], ["4.200 o más", "25 %"]], redondeo: "al medio quetzal de arriba" },
        bodega: [["Ciudad con bodega", "Ciudad de Guatemala, zona 12"], ["Recibir y etiquetar la mercancía", "sin costo"], ["Alistar cada pedido, hasta 5 unidades", "Q8,00 con 10 % de descuento; Q7,50 con 15 %; Q7,00 con 20 %; Q6,50 con 25 %"], ["Cada unidad de más", "Q1,60; Q1,50; Q1,40 y Q1,30, en el mismo orden"], ["Guardar lo que no se mueve", "Q45 por cada 0,25 m³, después de 90 días sin despachos"], ["Empaque", "papel burbuja Q2 por m²; cartón corrugado Q4 por m²"], ["Tareas extra", "Q30 la hora"]],
        pagos: pagosEffi("Q8", "Q280") },
      { id: "drop", plataforma: "Drop", logo: "/api/logo/drop", fuente: "datos confirmados por VALESTORETEAM el 29 de diciembre de 2026",
        resumen: [["Transportadoras", "Forza y Cargo Expreso"], ["Flete", "Q35 a cualquier lugar del país"], ["Recaudo", "4 %"], ["Seguro", "sin dato todavía"], ["Si el pedido se devuelve", "Q35, después de 2 intentos"], ["Descuento por volumen", "sin dato todavía"], ["Retiro del dinero", "3,39 % en cripto; por transferencia, lo que cobre el banco"]],
        transportadoras: [{ nombre: "Forza y Cargo Expreso", servicio: "El mismo precio con las dos, con 2 intentos de entrega",
          flete: { columnas: ["Destino", "Flete"], filas: [["Todo el país", "Q35"]] }, filas: [["Recaudo", "4 %"], ["Si se devuelve", "Q35"]], peso: ["Sin dato todavía."] }],
        pagos: [["Retiro en cripto", "3,39 %: 3 % más el 13 % de esa comisión. Miércoles y viernes; si lo pide antes del mediodía, llega el mismo día, y después, en 24 horas"], ["Transferencia a un banco", "de lunes a viernes, en 2 a 3 días hábiles. Drop no cobra; el banco sí puede cobrar"]] },
    ],
  },
  "costa-rica": {
    pais: "Costa Rica", moneda: "colones", pendientes: ["Drop"],
    propuestas: [{
      ...EFFI, fuente: "propuesta comercial de Effi del 13 de septiembre de 2026",
      impuestos: "El flete, el seguro y el recaudo de Red Logistic ya incluyen impuestos. A guardar mercancía quieta se le suma el IVA.",
      resumen: [["Transportadoras", "Moovin y Red Logistic"], ["Flete con Moovin, hasta 5 kg", "₡2.630 en el Gran Área Metropolitana (GAM) y ₡3.600 fuera"], ["Recaudo", "4 %"], ["Si el pedido se devuelve", "paga la ida y el seguro. No paga recaudo ni regreso"], ["Tiempos", "24 a 48 horas en el GAM; fuera, 48 a 72"], ["Descuento por volumen", "desde 90 guías al mes"], ["Retiro del dinero", "₡600 a Costa Rica o Colombia"]],
      transportadoras: [
        { nombre: "Moovin", servicio: "Hasta 20 kg, con 2 visitas al cliente. 24 a 48 horas en el GAM y 48 a 72 en zona rural",
          flete: { columnas: ["Peso", "GAM", "Fuera del GAM"], filas: [["Hasta 5 kg", "₡2.630", "₡3.600"], ["5,1 a 7 kg", "₡3.680", "₡4.130"], ["7,1 a 10 kg", "₡5.180", "₡5.630"], ["10,1 a 15 kg", "₡5.930", "₡10.350"], ["15,1 a 20 kg", "₡8.700", "₡17.850"]] },
          filas: [["Seguro", "sin costo hasta ₡300.000"], ["Máximo asegurado", "₡300.000"], ["Recaudo", "4 %, hasta ₡300.000"], ["Si se devuelve", "paga la ida. No paga recaudo ni regreso"]], peso: ["Hasta 20 kg. La propuesta no dice medidas máximas."] },
        { nombre: "Red Logistic", logo: LOGO("red-logistic"), servicio: "Con 3 visitas al cliente. 24 a 48 horas en el GAM, 48 a 72 fuera y 72 a 96 en zona especial",
          flete: { columnas: ["Peso", "GAM", "Fuera del GAM", "Especial"], filas: [["Hasta 1 kg", "₡2.930", "₡3.420", "₡4.890"], ["Kilo de más", "₡920", "₡1.090", "₡1.220"]] },
          filas: [["Seguro", "1,5 % del valor declarado, que debe ser de ₡15.000 o más"], ["Máximo asegurado", "₡1.500.000"], ["Recaudo", "4 %, hasta ₡300.000"], ["Si se devuelve", "paga la ida y el seguro. No paga recaudo ni regreso"]], peso: [CM6000] },
      ],
      descuentos: { filas: [["0 a 89 guías", "sin descuento"], ["90 a 599", "10 %"], ["600 a 1.799", "15 %"], ["1.800 a 2.999", "20 %"], ["3.000 o más", "25 %"]], redondeo: "a los ₡10 de arriba" },
      bodega: [["Alistar cada pedido", "₡1.100. Se cobra también si el pedido se devuelve"], ["Guardar lo que no se mueve", "₡2.500 más IVA al mes por cada 0,25 m³, después de 30 días. Cuenta como quieta la referencia con menos de 30 guías al mes"], ["Tareas extra", "₡2.350 la hora"]],
      pagos: pagosEffi("₡600", "₡18.000"),
    }],
  },
};

export const FLETE_TOTAL: Fila[] = [["Flete", "llevar el paquete de un lugar a otro"], ["Seguro (manejo)", "un porcentaje del valor declarado, para que respondan si el paquete se pierde o se daña"], ["Recaudo", "lo que cobra la transportadora por recibir el dinero del cliente"]];
export const REGLAS_DESCUENTO = ["Cuenta la suma de guías del mes con todas las transportadoras.", "El descuento se pide el mes siguiente de cumplir el volumen: no llega solo.", "Con dos meses seguidos por debajo, al tercero lo bajan sin avisar.", "Si declara mal el peso, le recalculan el flete a tarifa plena, sin descuento."];
export const PROHIBIDOS = ["Lo que la ley prohíbe transportar.", "Lo que no se puede importar o vender en el país de destino.", "Lo que pueda herir a alguien o dañar otros paquetes: vidrio, metal o cuchillos sin protección.", "Animales vivos.", "Dinero en efectivo y títulos al portador.", "Oro, plata, platino, piedras preciosas, joyas y objetos de valor sin asegurar.", "Todo lo que sea delito vender o mover."];
export const ANTES_DE_VENDER = ["Revise que el producto se pueda vender en el país al que lo manda. Si pide registro sanitario, téngalo a la mano.", "Si es de vidrio o se riega, empáquelo con protección y tome la foto antes de cerrar la caja: es su prueba en un reclamo.", "Declare el valor real. Si se pierde, no le reconocen más de lo declarado."];
export const APELAR = {
  que: "Si le niegan un reclamo, no se quede ahí: puede pedir que lo revisen otra vez. Eso es el recurso de reposición o apelación.",
  pasos: ["Guarde la respuesta donde le negaron el reclamo y mire la fecha.", "Lea por qué lo negaron: fuera de plazo, falta una prueba o no creen lo que pasó.", "Conteste ese motivo, con la prueba que faltó. Repetir lo mismo no sirve.", "Envíelo por escrito al asesor, con el número de guía y el del reclamo.", "Responden en 15 días hábiles. Anote la fecha y pregunte si se pasan."],
  plazoCo: "Tiene 10 días hábiles, contados desde el día siguiente a la respuesta.",
  plazoOtros: "Hágalo en los primeros 10 días hábiles desde el día siguiente a la respuesta. La propuesta dice ese plazo y la página de reclamos del país dice un mes: con el más corto va a la fija.",
  carta: "Hola. Presento recurso de reposición porque no estoy de acuerdo con la respuesta a mi reclamo.\nGuía: [número de guía]\nReclamo: [número del reclamo]\nFecha de la respuesta: [fecha]\nMotivo por el que lo negaron: [copiar el motivo]\nPor qué no es correcto: [explicar]\nPruebas nuevas: [fotos, factura, relación de despacho]\nPido que revisen el caso otra vez y reconozcan la indemnización que corresponde.",
};
export const NOVEDADES_APOYO = "Cuando usted ya habló con el cliente y corrigió la dirección o el teléfono, responda la novedad el mismo día. El equipo de novedades de Effi se la pasa a la transportadora.";
