import type { Metadata } from "next";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { BreakEvenEditor } from "@/components/builder/break-even-editor";
import { getBusinessOrNotFound, getBuilderCompletion, getRevenueAssumptions } from "@/lib/data/business";

export const metadata: Metadata = { title: "Pricing & Break-Even" };

export default async function BreakEvenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [business, completion, revenue] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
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
        eyebrow="Module 6 & 8"
        title="Pricing & Break-Even"
        description="Set your price and costs to see exactly how many sales you need before the business turns a profit."
      />
      <BreakEvenEditor
        businessId={id}
        currency={business.currency}
        initial={{
          priceCents: revenue?.price_cents ?? 0,
          variableCostCents: revenue?.variable_cost_cents ?? 0,
          fixedCostsCents: revenue?.fixed_costs_cents ?? 0,
          targetMonthlyUnits: revenue?.target_monthly_units ?? null,
        }}
      />
    </BuilderShell>
  );
}
