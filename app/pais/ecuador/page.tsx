import { Ecuador } from "@/components/ecuador/Ecuador";

export const metadata = { title: "Ecuador · VALESTORETEAM" };

export default async function Page({ searchParams }: { searchParams: Promise<{ con?: string }> }) {
  return <Ecuador inicial={(await searchParams).con === "dropi" ? "dropi" : "effi"} />;
}
