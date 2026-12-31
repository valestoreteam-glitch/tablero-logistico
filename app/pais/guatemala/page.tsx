import { Guatemala } from "@/components/guatemala/Guatemala";

export const metadata = { title: "Guatemala · VALESTORETEAM" };

export default async function Page({ searchParams }: { searchParams: Promise<{ con?: string }> }) {
  return <Guatemala inicial={(await searchParams).con} />;
}
