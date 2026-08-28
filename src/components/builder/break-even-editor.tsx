"use client";

import { useMemo, useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveRevenueAssumptions } from "@/lib/actions/financials";
import {
  calculateContributionMarginPerUnit,
  calculateContributionMarginPercent,
  calculateBreakEvenUnits,
  calculateBreakEvenRevenue,
} from "@/lib/finance/calculations";
import { formatCurrency, formatPercent, centsToUnits, unitsToCents } from "@/lib/format";

export function BreakEvenEditor({
  businessId,
  currency,
  initial,
}: {
  businessId: string;
  currency: string;
  initial: {
    priceCents: number;
    variableCostCents: number;
    fixedCostsCents: number;
    targetMonthlyUnits: number | null;
  };
}) {
  const [price, setPrice] = useState(centsToUnits(initial.priceCents));
  const [variableCost, setVariableCost] = useState(centsToUnits(initial.variableCostCents));
  const [fixedCosts, setFixedCosts] = useState(centsToUnits(initial.fixedCostsCents));
  const [targetUnits, setTargetUnits] = useState(initial.targetMonthlyUnits ?? 0);
  const [saved, setSaved] = useState(false);
  const [, startTransition] = useTransition();

  const result = useMemo(() => {
    const priceCents = unitsToCents(price);
    const variableCostCents = unitsToCents(variableCost);
    const fixedCostsCents = unitsToCents(fixedCosts);

    const contributionMarginCents = calculateContributionMarginPerUnit(priceCents, variableCostCents);
    const contributionMarginPercent = calculateContributionMarginPercent(priceCents, variableCostCents);
    const breakEvenUnits = calculateBreakEvenUnits(fixedCostsCents, contributionMarginCents);
    const breakEvenRevenueCents = calculateBreakEvenRevenue(fixedCostsCents, contributionMarginPercent);

    return { contributionMarginCents, contributionMarginPercent, breakEvenUnits, breakEvenRevenueCents };
  }, [price, variableCost, fixedCosts]);

  function persist(targetUnitsValue = targetUnits) {
    startTransition(async () => {
      const res = await saveRevenueAssumptions({
        businessId,
        priceCents: unitsToCents(price),
        variableCostCents: unitsToCents(variableCost),
        fixedCostsCents: unitsToCents(fixedCosts),
        targetMonthlyUnits: targetUnitsValue || null,
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
      }
    });
  }

  const isUnprofitable = result.contributionMarginCents <= 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Price per unit" currency={currency}>
            <Input type="number" min={0} value={price} onChange={(e) => setPrice(parseFloat(e.target.value) || 0)} onBlur={() => persist()} />
          </Field>
          <Field label="Variable cost per unit" currency={currency}>
            <Input type="number" min={0} value={variableCost} onChange={(e) => setVariableCost(parseFloat(e.target.value) || 0)} onBlur={() => persist()} />
          </Field>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Variable cost is what it costs you to make or deliver one unit — materials, packaging,
          payment fees.
        </p>

        <div className="mt-4">
          <Field label="Monthly fixed costs" currency={currency}>
            <Input type="number" min={0} value={fixedCosts} onChange={(e) => setFixedCosts(parseFloat(e.target.value) || 0)} onBlur={() => persist()} />
          </Field>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Rent, salaries, subscriptions — costs that don&apos;t change with sales volume.
          </p>
        </div>

        <div className="mt-4">
          <Label htmlFor="targetUnits">Target monthly sales (optional)</Label>
          <Input
            id="targetUnits"
            type="number"
            min={0}
            className="mt-1.5"
            value={targetUnits || ""}
            placeholder="0"
            onChange={(e) => setTargetUnits(parseInt(e.target.value, 10) || 0)}
            onBlur={() => persist()}
          />
        </div>

        <p className="mt-4 h-4 text-xs text-success transition-opacity" style={{ opacity: saved ? 1 : 0 }}>
          Saved
        </p>
      </div>

      <div className="h-fit rounded-xl border border-border bg-card p-5">
        {isUnprofitable ? (
          <div>
            <p className="inline-flex items-center rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
              Not profitable at these numbers
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Your price doesn&apos;t exceed your variable cost per unit, so more sales alone
              can&apos;t get you to break-even — raise your price or lower your variable cost.
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">Break-even point</p>
            <p className="mt-1 font-heading text-3xl font-semibold text-primary">
              {result.breakEvenUnits === null ? "—" : `${Math.ceil(result.breakEvenUnits).toLocaleString()} units/mo`}
            </p>
            <p className="text-sm text-muted-foreground">
              {result.breakEvenRevenueCents === null ? "" : `${formatCurrency(result.breakEvenRevenueCents, currency)} in monthly revenue`}
            </p>

            <div className="mt-5 space-y-2 text-sm">
              <Row label="Contribution margin / unit" value={formatCurrency(result.contributionMarginCents, currency)} />
              <Row
                label="Contribution margin %"
                value={result.contributionMarginPercent === null ? "—" : formatPercent(result.contributionMarginPercent)}
              />
            </div>

            {targetUnits > 0 && result.breakEvenUnits !== null ? (
              <p className="mt-4 rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">
                {targetUnits >= result.breakEvenUnits
                  ? `At ${targetUnits.toLocaleString()} units/month, you'd be above break-even.`
                  : `At ${targetUnits.toLocaleString()} units/month, you'd be below break-even — you need about ${Math.ceil(result.breakEvenUnits - targetUnits).toLocaleString()} more units/month.`}
              </p>
            ) : null}
          </>
        )}

        <p className="mt-4 text-xs text-muted-foreground">
          Break-even = fixed costs ÷ (price − variable cost per unit).
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  currency,
  children,
}: {
  label: string;
  currency: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label>
        {label} <span className="text-muted-foreground">({currency})</span>
      </Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
