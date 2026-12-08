import { notFound } from "next/navigation";
import { Agente } from "@/components/agentes/Agente";
import { AGENTES, agentePorCodigo } from "@/lib/agentes/paises";

export function generateStaticParams() {
  return AGENTES.map((a) => ({ codigo: a.codigo.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const a = agentePorCodigo(codigo);
  return { title: a ? `Agente logístico ${a.pais} · VALESTORETEAM` : "Agente no encontrado" };
}

export default async function Page({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const a = agentePorCodigo(codigo);
  if (!a) notFound();
  return <Agente agente={a} />;
}
