import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { MetricCard } from "@/components/dashboard/metric-card";
import {
  getBusinessOrNotFound,
  getBuilderCompletion,
  getExpenses,
  getRevenueAssumptions,
} from "@/lib/data/business";
import {
  calculateStartupCapital,
  calculateBreakEvenUnits,
  calculateBreakEvenRevenue,
  calculateContributionMarginPercent,
} from "@/lib/finance/calculations";
import { formatCurrency } from "@/lib/format";

export const metadata: Metadata = { title: "Financials" };

export default async function FinancialsOverviewPage({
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

  const oneTimeCents = sumByCategory(expenses, "one_time");
  const preLaunchCents = sumByCategory(expenses, "pre_launch");
  const workingCapitalCents = sumByCategory(expenses, "working_capital");
  const startupCapital = calculateStartupCapital({
    oneTimeCents,
    preLaunchCents,
    workingCapitalCents,
    contingencyPercent: revenue ? Number(revenue.contingency_percent) : 10,
  });

  const contributionMarginPercent = revenue
    ? calculateContributionMarginPercent(revenue.price_cents, revenue.variable_cost_cents)
    : null;
  const breakEvenUnits = revenue
    ? calculateBreakEvenUnits(
        revenue.fixed_costs_cents,
        revenue.price_cents - revenue.variable_cost_cents,
      )
    : null;
  const breakEvenRevenue = revenue
    ? calculateBreakEvenRevenue(revenue.fixed_costs_cents, contributionMarginPercent)
    : null;

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} activeSectionId="financials" completion={completion} />}
    >
      <SectionHeader
        eyebrow="Modules 6–8"
        title="Financials"
        description="Startup costs and pricing — the two pieces every founder needs before deciding whether the numbers work."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Startup capital needed"
          value={formatCurrency(startupCapital.totalCents, business.currency)}
          hint="One-time costs + pre-launch costs + working capital, plus your contingency percent."
        />
        <MetricCard
          label="Break-even units / month"
          value={breakEvenUnits === null ? "—" : Math.ceil(breakEvenUnits).toLocaleString()}
          hint="Fixed costs ÷ (price − variable cost per unit)."
        />
        <MetricCard
          label="Break-even revenue / month"
          value={breakEvenRevenue === null ? "—" : formatCurrency(breakEvenRevenue, business.currency)}
          hint="Fixed costs ÷ contribution margin percent."
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link
          href={`/businesses/${id}/financials/startup-costs`}
          className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
        >
          <p className="font-medium text-foreground">Startup Cost Estimator</p>
          <p className="mt-1 text-sm text-muted-foreground">
            List one-time, pre-launch, and working capital expenses.
          </p>
          <span className="mt-3 flex items-center gap-1 text-sm font-medium text-primary">
            {expenses.length > 0 ? "Continue" : "Start"}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
        <Link
          href={`/businesses/${id}/financials/break-even`}
          className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
        >
          <p className="font-medium text-foreground">Pricing & Break-Even</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Set your price and costs, and see exactly how many sales you need.
          </p>
          <span className="mt-3 flex items-center gap-1 text-sm font-medium text-primary">
            {revenue ? "Continue" : "Start"}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
        <Link
          href={`/businesses/${id}/financials/projections`}
          className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
        >
          <p className="font-medium text-foreground">Financial Projections</p>
          <p className="mt-1 text-sm text-muted-foreground">
            A 12-month P&amp;L scenario with conservative/base/optimistic growth.
          </p>
          <span className="mt-3 flex items-center gap-1 text-sm font-medium text-primary">
            {revenue?.monthly_growth_rate ? "Continue" : "Start"}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>
    </BuilderShell>
  );
}

function sumByCategory(
  expenses: { category: string; amount_cents: number }[],
  category: string,
): number {
  return expenses
    .filter((expense) => expense.category === category)
    .reduce((sum, expense) => sum + expense.amount_cents, 0);
}
