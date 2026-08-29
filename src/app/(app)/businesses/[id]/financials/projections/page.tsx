import type { Metadata } from "next";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { FinancialModel } from "@/components/builder/financial-model";
import { getBusinessOrNotFound, getBuilderCompletion, getRevenueAssumptions } from "@/lib/data/business";

export const metadata: Metadata = { title: "Financial Projections" };

export default async function ProjectionsPage({ params }: { params: Promise<{ id: string }> }) {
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
        eyebrow="Module 8"
        title="Financial Projections"
        description="A 12-month scenario built from your pricing and cost assumptions — not a prediction."
      />
      <FinancialModel
        businessId={id}
        currency={business.currency}
        priceCents={revenue?.price_cents ?? 0}
        variableCostCents={revenue?.variable_cost_cents ?? 0}
        fixedCostsCents={revenue?.fixed_costs_cents ?? 0}
        initialUnits={revenue?.target_monthly_units ?? 0}
        initialGrowthRate={revenue?.monthly_growth_rate ?? 0}
        initialStartingCash={revenue?.starting_cash_cents ?? 0}
      />
    </BuilderShell>
  );
}
