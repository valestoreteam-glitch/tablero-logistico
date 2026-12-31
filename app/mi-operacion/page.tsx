import type { Metadata } from "next";
import { MiOperacion } from "@/components/mi-operacion/MiOperacion";

export const metadata: Metadata = {
  title: "Mi operación · resumen del mes",
  description: "Escriba sus guías despachadas, entregadas y devueltas por país y plataforma, y vea su resumen del mes.",
};

export default function Page() {
  return <MiOperacion />;
}
