/**
 * Financial calculation engine — the single source of truth for every
 * number the Builder shows. Every UI surface that needs a financial
 * metric calls into here rather than recomputing it inline (spec §60/61).
 *
 * Conventions:
 *  - All money amounts are integer cents (see src/types/database.ts).
 *  - A calculation that is mathematically undefined for the given inputs
 *    (division by zero or a negative denominator) returns `null` instead
 *    of NaN/Infinity. Callers render `null` as "—", never as an error.
 *  - Percentages are returned as ratios (0.55, not 55) — format with
 *    formatPercent() from src/lib/format.ts at render time.
 */

export interface StartupCapitalInput {
  oneTimeCents: number;
  preLaunchCents: number;
  workingCapitalCents: number;
  contingencyPercent: number;
}

export interface StartupCapitalResult {
  oneTimeCents: number;
  preLaunchCents: number;
  workingCapitalCents: number;
  subtotalCents: number;
  contingencyCents: number;
  totalCents: number;
}

export interface MonthlyProjectionInput {
  months: number;
  startingUnitsPerMonth: number;
  monthlyGrowthRate: number;
  priceCents: number;
  variableCostCents: number;
  fixedCostsCentsPerMonth: number;
  startingCashCents: number;
  seasonalityMultipliers?: number[];
}

export interface MonthlyProjectionRow {
  month: number;
  units: number;
  revenueCents: number;
  cogsCents: number;
  grossProfitCents: number;
  fixedCostsCents: number;
  operatingProfitCents: number;
  cashBalanceCents: number;
}

function isPositive(n: number): boolean {
  return Number.isFinite(n) && n > 0;
}

export function calculateGrossProfit(revenueCents: number, cogsCents: number): number {
  return revenueCents - cogsCents;
}

export function calculateGrossMargin(revenueCents: number, cogsCents: number): number | null {
  if (!isPositive(revenueCents)) return null;
  return calculateGrossProfit(revenueCents, cogsCents) / revenueCents;
}

export function calculateContributionMarginPerUnit(
  priceCents: number,
  variableCostCents: number,
): number {
  return priceCents - variableCostCents;
}

export function calculateContributionMarginPercent(
  priceCents: number,
  variableCostCents: number,
): number | null {
  if (!isPositive(priceCents)) return null;
  return calculateContributionMarginPerUnit(priceCents, variableCostCents) / priceCents;
}

/** Units of sales volume needed per period to cover fixed costs. */
export function calculateBreakEvenUnits(
  fixedCostsCents: number,
  contributionMarginPerUnitCents: number,
): number | null {
  if (!isPositive(contributionMarginPerUnitCents)) return null;
  if (fixedCostsCents <= 0) return 0;
  return fixedCostsCents / contributionMarginPerUnitCents;
}

export function calculateBreakEvenRevenue(
  fixedCostsCents: number,
  contributionMarginPercent: number | null,
): number | null {
  if (contributionMarginPercent === null || !isPositive(contributionMarginPercent)) return null;
  if (fixedCostsCents <= 0) return 0;
  return fixedCostsCents / contributionMarginPercent;
}

export function calculateMarkupPercent(priceCents: number, costCents: number): number | null {
  if (!isPositive(costCents)) return null;
  return (priceCents - costCents) / costCents;
}

export function calculateCAC(
  totalMarketingSpendCents: number,
  newCustomers: number,
): number | null {
  if (!isPositive(newCustomers)) return null;
  return totalMarketingSpendCents / newCustomers;
}

export function calculateROAS(revenueCents: number, adSpendCents: number): number | null {
  if (!isPositive(adSpendCents)) return null;
  return revenueCents / adSpendCents;
}

export interface LTVInput {
  averageOrderValueCents: number;
  purchasesPerYear: number;
  customerLifespanYears: number;
  grossMarginPercent?: number | null;
}

/** Simple LTV = AOV x purchase frequency x lifespan, optionally scaled by gross margin. */
export function calculateLTV({
  averageOrderValueCents,
  purchasesPerYear,
  customerLifespanYears,
  grossMarginPercent,
}: LTVInput): number {
  const revenueBasedLtv = averageOrderValueCents * purchasesPerYear * customerLifespanYears;
  if (grossMarginPercent === undefined || grossMarginPercent === null) return revenueBasedLtv;
  return revenueBasedLtv * grossMarginPercent;
}

export function calculateLTVtoCACRatio(ltvCents: number, cacCents: number | null): number | null {
  if (cacCents === null || !isPositive(cacCents)) return null;
  return ltvCents / cacCents;
}

/** Net burn per month: cash out minus cash in. Positive = burning cash. */
export function calculateBurnRate(cashInCents: number, cashOutCents: number): number {
  return cashOutCents - cashInCents;
}

/** Months of runway remaining. Returns null if the business isn't burning cash (not at risk). */
export function calculateRunwayMonths(
  cashOnHandCents: number,
  netBurnPerMonthCents: number,
): number | null {
  if (!isPositive(netBurnPerMonthCents)) return null;
  return cashOnHandCents / netBurnPerMonthCents;
}

export function calculateStartupCapital({
  oneTimeCents,
  preLaunchCents,
  workingCapitalCents,
  contingencyPercent,
}: StartupCapitalInput): StartupCapitalResult {
  const subtotalCents = oneTimeCents + preLaunchCents + workingCapitalCents;
  const contingencyCents = Math.round(subtotalCents * (Math.max(contingencyPercent, 0) / 100));
  return {
    oneTimeCents,
    preLaunchCents,
    workingCapitalCents,
    subtotalCents,
    contingencyCents,
    totalCents: subtotalCents + contingencyCents,
  };
}

/**
 * Projects a simple monthly P&L + cash balance forward from a set of
 * founder assumptions. This is a scenario, not a prediction — the caller
 * is responsible for labeling it as such in the UI (spec §23/§25).
 */
export function projectMonthlyPL({
  months,
  startingUnitsPerMonth,
  monthlyGrowthRate,
  priceCents,
  variableCostCents,
  fixedCostsCentsPerMonth,
  startingCashCents,
  seasonalityMultipliers,
}: MonthlyProjectionInput): MonthlyProjectionRow[] {
  const rows: MonthlyProjectionRow[] = [];
  let cashBalanceCents = startingCashCents;

  for (let month = 1; month <= Math.max(months, 0); month++) {
    const growthFactor = Math.pow(1 + monthlyGrowthRate, month - 1);
    const seasonality = seasonalityMultipliers?.[(month - 1) % (seasonalityMultipliers.length || 1)] ?? 1;
    const units = Math.max(0, Math.round(startingUnitsPerMonth * growthFactor * seasonality));

    const revenueCents = units * priceCents;
    const cogsCents = units * variableCostCents;
    const grossProfitCents = calculateGrossProfit(revenueCents, cogsCents);
    const operatingProfitCents = grossProfitCents - fixedCostsCentsPerMonth;
    cashBalanceCents += operatingProfitCents;

    rows.push({
      month,
      units,
      revenueCents,
      cogsCents,
      grossProfitCents,
      fixedCostsCents: fixedCostsCentsPerMonth,
      operatingProfitCents,
      cashBalanceCents,
    });
  }

  return rows;
}

/** First month where cumulative operating profit turns non-negative, or null if it never does within the projection. */
export function findBreakEvenMonth(rows: MonthlyProjectionRow[]): number | null {
  let cumulative = 0;
  for (const row of rows) {
    cumulative += row.operatingProfitCents;
    if (cumulative >= 0) return row.month;
  }
  return null;
}
