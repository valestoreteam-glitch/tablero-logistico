import type { Metadata } from "next";
import { Cuentas } from "@/components/cuentas/Cuentas";

export const metadata: Metadata = { title: "Cuentas de prueba" };

export default function Page() {
  return <Cuentas />;
}
