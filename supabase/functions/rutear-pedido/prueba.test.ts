// Pruebas de las reglas de ruteo. Correr con: node --experimental-strip-types supabase/functions/rutear-pedido/prueba.test.ts
import { leerPedido, decidir, cuerpoMastershop } from "./index.ts";
const mapa = new Map([["gel reductor", { id_producto: 123, id_variante: null }]]);
const base = { pais: "CO", total: 89900, productos: [{ nombre: "Gel reductor", cantidad: 1, precio: 79900 }], envio: 10000,
  cliente: { nombre: "Ana Pérez", telefono: "3000000000" }, direccion: "Cra 1 # 2-3" };
const casos: [string, any, string][] = [
  ["Unmerco + Bogotá", { ...base, ciudad: "Bogotá D.C.", etiquetas: "UNMERCO" }, "mastershop"],
  ["Unmerco + Soacha", { ...base, ciudad: "Soacha", etiquetas: ["Unmerco"] }, "mastershop"],
  ["Unmerco por tabla + Medellín", { ...base, ciudad: "MEDELLIN" }, "mastershop"],
  ["Unmerco + pueblo sin bodega", { ...base, ciudad: "Mitú", etiquetas: "UNMERCO" }, "effi"],
  ["Oficina aunque sea Unmerco en Bogotá", { ...base, ciudad: "Bogotá", etiquetas: "UNMERCO, OFICINA" }, "effi"],
  ["Oficina en la dirección", { ...base, ciudad: "Cali", direccion: "Recoge en oficina Interrapidísimo" }, "effi"],
  ["Oficina 302 es dirección, no retiro", { ...base, ciudad: "Cali", direccion: "Calle 5 # 10-20 oficina 302", etiquetas: "UNMERCO" }, "mastershop"],
  ["Otro proveedor", { ...base, ciudad: "Cali", productos: [{ nombre: "Faja", cantidad: 1, precio: 50000 }] }, "revisar"],
  ["Carrito mezclado", { ...base, ciudad: "Cali", productos: [...base.productos, { nombre: "Faja", cantidad: 1, precio: 1 }] }, "revisar"],
  ["Cartagena del Chairá no es Cartagena", { ...base, ciudad: "Cartagena del Chairá", etiquetas: "UNMERCO" }, "effi"],
  ["Ciudad con coma", { ...base, ciudad: "Bello, Antioquia", etiquetas: "UNMERCO" }, "mastershop"],
  ["Guatemala", { ...base, pais: "GT", ciudad: "Guatemala" }, "fuera_de_alcance"],
];
let mal = 0;
for (const [n, b, esperado] of casos) {
  const d = decidir(leerPedido(b), mapa);
  const ok = d.destino === esperado; if (!ok) mal++;
  console.log(ok ? "OK  " : "FALLA", n, "->", d.destino, "|", d.motivo, d.bodega ?? "");
}
const c: any = cuerpoMastershop(leerPedido({ ...base, id: "#5001", ciudad: "Bogotá" }), mapa);
const suma = c.cuerpo.order_items.reduce((s: number, i: any) => s + i.price * i.quantity, 0) + c.cuerpo.additional_charge.reduce((s: number, a: any) => s + a.value, 0);
console.log(suma === c.cuerpo.order_transaction.total ? "OK  " : (mal++, "FALLA"), "Total cuadra con Mastershop", suma);
if (mal) { console.log(mal, "fallas"); process.exit(1); }
