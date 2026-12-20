import { OpportunityDetail } from "@/modules/compatibility/OpportunityDetail";

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OpportunityDetail id={id} />;
}
