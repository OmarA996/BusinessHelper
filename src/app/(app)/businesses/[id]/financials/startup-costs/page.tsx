import type { Metadata } from "next";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { StartupCostEditor } from "@/components/builder/startup-cost-editor";
import {
  getBusinessOrNotFound,
  getBuilderCompletion,
  getExpenses,
  getRevenueAssumptions,
} from "@/lib/data/business";

export const metadata: Metadata = { title: "Startup Costs" };

export default async function StartupCostsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [business, completion, expenses, revenue] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
    getExpenses(id),
    getRevenueAssumptions(id),
  ]);

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} activeSectionId="financials" completion={completion} />}
    >
      <SectionHeader
        eyebrow="Module 7"
        title="Startup Costs"
        description="List every one-time, pre-launch, and working-capital expense you can think of — the contingency line covers the ones you can't."
      />
      <StartupCostEditor
        businessId={id}
        currency={business.currency}
        initialExpenses={expenses}
        initialContingencyPercent={revenue ? Number(revenue.contingency_percent) : 10}
      />
    </BuilderShell>
  );
}
