import type { Metadata } from "next";
import { Fletes } from "@/components/fletes/Fletes";

export const metadata: Metadata = { title: "Fletes mes a mes · VALESTORETEAM" };

export default function Page() {
  return <Fletes />;
}
