"use client";

import { useMemo, useState, useTransition } from "react";
import { AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { saveGrowthAssumptions } from "@/lib/actions/financials";
import { projectMonthlyPL, findBreakEvenMonth } from "@/lib/finance/calculations";
import { formatCurrency, formatPercent, centsToUnits, unitsToCents } from "@/lib/format";
import { cn } from "@/lib/utils";

type Scenario = "conservative" | "base" | "optimistic";

const SCENARIO_LABELS: Record<Scenario, string> = {
  conservative: "Conservative",
  base: "Base",
  optimistic: "Optimistic",
};

/** Multipliers applied to the founder's base assumptions per scenario (spec §23). */
const SCENARIO_FACTORS: Record<Scenario, { units: number; growth: number }> = {
  conservative: { units: 0.8, growth: 0.5 },
  base: { units: 1, growth: 1 },
  optimistic: { units: 1.2, growth: 1.5 },
};

export function FinancialModel({
  businessId,
  currency,
  priceCents,
  variableCostCents,
  fixedCostsCents,
  initialUnits,
  initialGrowthRate,
  initialStartingCash,
}: {
  businessId: string;
  currency: string;
  priceCents: number;
  variableCostCents: number;
  fixedCostsCents: number;
  initialUnits: number;
  initialGrowthRate: number;
  initialStartingCash: number;
}) {
  const [units, setUnits] = useState(initialUnits || 0);
  const [growthRate, setGrowthRate] = useState(Math.round(initialGrowthRate * 100));
  const [startingCash, setStartingCash] = useState(centsToUnits(initialStartingCash));
  const [scenario, setScenario] = useState<Scenario>("base");
  const [, startTransition] = useTransition();

  function persist(nextUnits = units, nextGrowth = growthRate, nextCash = startingCash) {
    startTransition(() => {
      saveGrowthAssumptions({
        businessId,
        targetMonthlyUnits: nextUnits,
        monthlyGrowthRate: nextGrowth / 100,
        startingCashCents: unitsToCents(nextCash),
      });
    });
  }

  const rows = useMemo(() => {
    if (priceCents <= 0) return [];
    const factors = SCENARIO_FACTORS[scenario];
    return projectMonthlyPL({
      months: 12,
      startingUnitsPerMonth: units * factors.units,
      monthlyGrowthRate: (growthRate / 100) * factors.growth,
      priceCents,
      variableCostCents,
      fixedCostsCentsPerMonth: fixedCostsCents,
      startingCashCents: unitsToCents(startingCash),
    });
  }, [scenario, units, growthRate, startingCash, priceCents, variableCostCents, fixedCostsCents]);

  const breakEvenMonth = findBreakEvenMonth(rows);
  const negativeCashMonths = rows.filter((r) => r.cashBalanceCents < 0);
  const isHighGrowth = growthRate > 20;

  if (priceCents <= 0) {
    return (
      <p className="rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
        Set your price and variable cost in Pricing &amp; Break-Even first — the projection needs
        those numbers.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label>Starting monthly units</Label>
            <Input
              className="mt-1.5"
              type="number"
              min={0}
              value={units}
              onChange={(e) => setUnits(parseInt(e.target.value, 10) || 0)}
              onBlur={() => persist()}
            />
          </div>
          <div>
            <Label>Monthly growth rate (%)</Label>
            <Input
              className="mt-1.5"
              type="number"
              value={growthRate}
              onChange={(e) => setGrowthRate(parseFloat(e.target.value) || 0)}
              onBlur={() => persist()}
            />
          </div>
          <div>
            <Label>
              Starting cash <span className="text-muted-foreground">({currency})</span>
            </Label>
            <Input
              className="mt-1.5"
              type="number"
              min={0}
              value={startingCash}
              onChange={(e) => setStartingCash(parseFloat(e.target.value) || 0)}
              onBlur={() => persist()}
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          This is a scenario based on your assumptions, not a prediction.
        </p>
      </div>

      <Tabs value={scenario} onValueChange={(v) => setScenario(v as Scenario)}>
        <TabsList>
          {(Object.keys(SCENARIO_LABELS) as Scenario[]).map((key) => (
            <TabsTrigger key={key} value={key}>
              {SCENARIO_LABELS[key]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isHighGrowth ? (
        <Warning>
          Your forecast assumes {growthRate}% month-over-month growth. Consider validating this
          assumption against your actual acquisition capacity.
        </Warning>
      ) : null}
      {negativeCashMonths.length > 0 ? (
        <Warning>
          Your current assumptions result in negative cash flow in month
          {negativeCashMonths.length === 1 ? "" : "s"}{" "}
          {negativeCashMonths.map((r) => r.month).join(", ")}.
        </Warning>
      ) : null}
      {breakEvenMonth ? (
        <p className="text-sm text-muted-foreground">
          Break-even reached in <span className="font-medium text-foreground">month {breakEvenMonth}</span> under
          the {SCENARIO_LABELS[scenario].toLowerCase()} scenario.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          This scenario doesn&apos;t reach break-even within 12 months.
        </p>
      )}

      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead>Units</TableHead>
              <TableHead>Revenue</TableHead>
              <TableHead>COGS</TableHead>
              <TableHead>Gross Profit</TableHead>
              <TableHead>Fixed Costs</TableHead>
              <TableHead>Operating Profit</TableHead>
              <TableHead>Cash Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.month}>
                <TableCell>{row.month}</TableCell>
                <TableCell>{row.units.toLocaleString()}</TableCell>
                <TableCell>{formatCurrency(row.revenueCents, currency)}</TableCell>
                <TableCell>{formatCurrency(row.cogsCents, currency)}</TableCell>
                <TableCell>{formatCurrency(row.grossProfitCents, currency)}</TableCell>
                <TableCell>{formatCurrency(row.fixedCostsCents, currency)}</TableCell>
                <TableCell
                  className={cn(row.operatingProfitCents < 0 && "text-destructive")}
                >
                  {formatCurrency(row.operatingProfitCents, currency)}
                </TableCell>
                <TableCell
                  className={cn("font-medium", row.cashBalanceCents < 0 && "text-destructive")}
                >
                  {formatCurrency(row.cashBalanceCents, currency)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className="text-xs text-muted-foreground">
        Contribution margin: {formatCurrency(priceCents - variableCostCents, currency)} per unit (
        {formatPercent((priceCents - variableCostCents) / priceCents)}). Scenarios scale your
        starting units and growth rate — conservative at 80% units / 50% growth, optimistic at
        120% units / 150% growth.
      </p>
    </div>
  );
}

function Warning({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
