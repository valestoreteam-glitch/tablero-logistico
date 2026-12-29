// CAS de Dropi: reclamos a la transportadora, paso a paso. Fuente: manual y video del CAS (carpeta pública de Dropi Chile).
export const CAS_CL: { titulo: string; resumen: string; pasos: string[]; motivos: [string, string][]; ojo: string[]; enlaces: [string, string][] } = {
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
};
