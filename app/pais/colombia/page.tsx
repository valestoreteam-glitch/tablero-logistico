import { Colombia } from "@/components/colombia/Colombia";

export const metadata = { title: "Colombia · VALESTORETEAM" };

export default async function Page({ searchParams }: { searchParams: Promise<{ con?: string }> }) {
  return <Colombia inicial={(await searchParams).con} />;
}
