import type { Metadata } from "next";
import { Calculadora } from "@/components/calculadora/Calculadora";

export const metadata: Metadata = { title: "Calculadora de rentabilidad · VALESTORETEAM" };

export default function Page() {
  return <Calculadora />;
}
