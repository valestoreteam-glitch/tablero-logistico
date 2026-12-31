import { CostaRica } from "@/components/costa-rica/CostaRica";

export const metadata = { title: "Costa Rica · VALESTORETEAM" };

export default async function Page({ searchParams }: { searchParams: Promise<{ con?: string }> }) {
  return <CostaRica inicial={(await searchParams).con} />;
}
