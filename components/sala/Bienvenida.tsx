"use client";

import { useEffect, useState } from "react";
import { fechaColombia } from "@/lib/formato";
import { reflexionDelDia } from "@/lib/reflexiones";

export function Bienvenida() {
  // Se calcula en el navegador: la página se genera al publicar y traería la reflexión de ese día.
  const [hoy, setHoy] = useState<{ fecha: string; texto: string } | null>(null);

  useEffect(() => {
    const poner = () => {
      const ahora = new Date();
      const texto = reflexionDelDia(ahora);
      setHoy((antes) => (antes?.texto === texto ? antes : { fecha: fechaColombia(ahora), texto }));
    };
    poner();
    const id = window.setInterval(poner, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="h-bienvenida" aria-label="Mensaje y reflexión del día">
      <div className="vidrio h-mision">
        <h2>💛 Hecha con amor para ayudar a transformar vidas en Latam.</h2>
        <p>
          Gratis, para que decida con números y no con corazonadas. Es una base, no la última palabra: cambie los costos y
          valores por los suyos y sepa si su producto da antes de pautar un solo peso.
        </p>
      </div>
      <div className="h-reflexion">
        <h2>Reflexión del día{hoy && <span> · {hoy.fecha}</span>}</h2>
        <p>{hoy?.texto}</p>
      </div>
    </section>
  );
}
