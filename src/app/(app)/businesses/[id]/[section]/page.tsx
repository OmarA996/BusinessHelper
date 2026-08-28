import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock3 } from "lucide-react";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { EmptyState } from "@/components/shared/empty-state";
import { getBusinessOrNotFound, getBuilderCompletion } from "@/lib/data/business";
import { getBuilderSection } from "@/lib/data/builder-sections";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const nav = getBuilderSection(section);
  return { title: nav?.label ?? "Business Builder" };
}

export default async function PlannedModulePage({
  params,
}: {
  params: Promise<{ id: string; section: string }>;
}) {
  const { id, section } = await params;
  const nav = getBuilderSection(section);
  if (!nav || nav.status !== "planned") notFound();

  const [business, completion] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
  ]);

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} activeSectionId={section} completion={completion} />}
    >
      <SectionHeader title={nav.label} description={nav.description} />
      <EmptyState
        icon={Clock3}
        title="This module is coming in a future update"
        description="The Idea, Customer, Value Proposition, and Financials modules are ready today. This one is on the roadmap next."
      />
    </BuilderShell>
  );
}
