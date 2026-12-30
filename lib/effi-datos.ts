// Lo que publica Effi de cada transportadora: cartelera de junio de 2026 (efficommerce.com) y propuestas comerciales en PDF.
export type TransportadoraEffi = { nombre: string; devueltos: string; aTiempo: string; lineas: string[] };

export const EFFI_PAIS: Record<string, TransportadoraEffi[]> = {
  Colombia: [
    { nombre: "Coordinadora", devueltos: "11,31 %", aTiempo: "87,97 %", lineas: ["2 intentos de entrega", "Novedades: 15 días calendario desde el despacho", "Devuelto: cobra la ida y también el regreso, salvo que pague el seguro de devolución gratis (desde $1.150)"] },
    { nombre: "Servientrega", devueltos: "12,21 %", aTiempo: "86,72 %", lineas: ["2 intentos de entrega", "Devuelto: cobra la ida y el recaudo"] },
    { nombre: "Envía", devueltos: "12,67 %", aTiempo: "95 %", lineas: ["3 intentos de entrega", "Novedades: 3 días hábiles para responder", "Devuelto: cobra solo la ida"] },
    { nombre: "TCC", devueltos: "15,1 %", aTiempo: "96,63 %", lineas: ["3 intentos de entrega", "Novedades: 5 días hábiles para responder", "Devuelto: cobra la ida y el recaudo"] },
    { nombre: "Domina", devueltos: "15,35 %", aTiempo: "77,36 %", lineas: ["3 intentos de entrega", "Novedades: 3 días hábiles para responder", "Devuelto: cobra solo la ida"] },
    { nombre: "Interrapidísimo", devueltos: "17,82 %", aTiempo: "97,33 %", lineas: ["2 intentos de entrega", "Devuelto: cobra la ida y el recaudo"] },
  ],
  Ecuador: [
    { nombre: "Laarcourier", devueltos: "14,4 %", aTiempo: "85,53 %", lineas: ["3 intentos de entrega", "Novedades: 3 días hábiles para responder"] },
    { nombre: "Servientrega", devueltos: "16,02 %", aTiempo: "90,78 %", lineas: ["3 intentos de entrega", "Novedades: 3 días hábiles para responder"] },
    { nombre: "Gintracom", devueltos: "27,2 %", aTiempo: "97,85 %", lineas: ["3 intentos de entrega", "Novedades: 3 días hábiles para responder"] },
  ],
  "República Dominicana": [{ nombre: "Gintracom", devueltos: "37,06 %", aTiempo: "97,73 %", lineas: ["3 intentos de entrega", "Novedades: 3 días hábiles para responder"] }],
  Guatemala: [{ nombre: "Cargo Expreso", devueltos: "29,9 %", aTiempo: "73,03 %", lineas: ["3 intentos de entrega", "Novedades: 2 días hábiles para responder"] }],
};
