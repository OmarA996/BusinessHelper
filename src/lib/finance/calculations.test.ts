import { describe, expect, it } from "vitest";
import {
  calculateGrossProfit,
  calculateGrossMargin,
  calculateContributionMarginPerUnit,
  calculateContributionMarginPercent,
  calculateBreakEvenUnits,
  calculateBreakEvenRevenue,
  calculateMarkupPercent,
  calculateCAC,
  calculateROAS,
  calculateLTV,
  calculateLTVtoCACRatio,
  calculateBurnRate,
  calculateRunwayMonths,
  calculateStartupCapital,
  projectMonthlyPL,
  findBreakEvenMonth,
} from "./calculations";

function expectFiniteOrNull(value: unknown) {
  if (value === null) return;
  expect(Number.isFinite(value)).toBe(true);
}

describe("calculateGrossProfit", () => {
  it("computes revenue minus COGS", () => {
    expect(calculateGrossProfit(10_000, 4_000)).toBe(6_000);
  });

  it("handles zero revenue", () => {
    expect(calculateGrossProfit(0, 0)).toBe(0);
  });

  it("allows negative profit when COGS exceeds revenue", () => {
    expect(calculateGrossProfit(1_000, 5_000)).toBe(-4_000);
  });
});

describe("calculateGrossMargin", () => {
  it("returns null instead of NaN when revenue is zero", () => {
    expect(calculateGrossMargin(0, 0)).toBeNull();
  });

  it("returns null for negative revenue", () => {
    expect(calculateGrossMargin(-100, 10)).toBeNull();
  });

  it("computes 100% margin when COGS is zero", () => {
    expect(calculateGrossMargin(10_000, 0)).toBe(1);
  });

  it("computes negative margin when COGS exceeds revenue", () => {
    expect(calculateGrossMargin(1_000, 3_000)).toBe(-2);
  });

  it("handles decimal inputs", () => {
    expect(calculateGrossMargin(1050, 525)).toBeCloseTo(0.5);
  });

  it("handles very large values without overflow", () => {
    const result = calculateGrossMargin(1e15, 4e14);
    expectFiniteOrNull(result);
    expect(result).toBeCloseTo(0.6);
  });
});

describe("calculateContributionMarginPerUnit / Percent", () => {
  it("computes per-unit margin", () => {
    expect(calculateContributionMarginPerUnit(2500, 1000)).toBe(1500);
  });

  it("returns null percent when price is zero", () => {
    expect(calculateContributionMarginPercent(0, 500)).toBeNull();
  });

  it("returns negative percent when variable cost exceeds price", () => {
    expect(calculateContributionMarginPercent(1000, 1500)).toBeCloseTo(-0.5);
  });
});

describe("calculateBreakEvenUnits", () => {
  it("computes break-even units", () => {
    expect(calculateBreakEvenUnits(300_000, 3_000)).toBe(100);
  });

  it("returns 0 when fixed costs are zero", () => {
    expect(calculateBreakEvenUnits(0, 1_000)).toBe(0);
  });

  it("returns null when contribution margin is zero (never breaks even)", () => {
    expect(calculateBreakEvenUnits(100_000, 0)).toBeNull();
  });

  it("returns null when contribution margin is negative", () => {
    expect(calculateBreakEvenUnits(100_000, -500)).toBeNull();
  });
});

describe("calculateBreakEvenRevenue", () => {
  it("computes break-even revenue from a contribution margin percent", () => {
    expect(calculateBreakEvenRevenue(300_000, 0.6)).toBe(500_000);
  });

  it("returns null when contribution margin percent is null", () => {
    expect(calculateBreakEvenRevenue(300_000, null)).toBeNull();
  });

  it("returns null when contribution margin percent is zero or negative", () => {
    expect(calculateBreakEvenRevenue(300_000, 0)).toBeNull();
    expect(calculateBreakEvenRevenue(300_000, -0.2)).toBeNull();
  });
});

describe("calculateMarkupPercent", () => {
  it("returns null when cost is zero", () => {
    expect(calculateMarkupPercent(1000, 0)).toBeNull();
  });

  it("computes markup over cost", () => {
    expect(calculateMarkupPercent(1500, 1000)).toBeCloseTo(0.5);
  });
});

describe("calculateCAC / ROAS", () => {
  it("returns null CAC when there are no new customers", () => {
    expect(calculateCAC(50_000, 0)).toBeNull();
  });

  it("computes CAC", () => {
    expect(calculateCAC(50_000, 25)).toBe(2_000);
  });

  it("returns null ROAS when ad spend is zero", () => {
    expect(calculateROAS(10_000, 0)).toBeNull();
  });

  it("computes ROAS", () => {
    expect(calculateROAS(30_000, 10_000)).toBe(3);
  });
});

describe("calculateLTV / LTV:CAC", () => {
  it("computes revenue-based LTV without a margin", () => {
    expect(
      calculateLTV({
        averageOrderValueCents: 5_000,
        purchasesPerYear: 4,
        customerLifespanYears: 3,
      }),
    ).toBe(60_000);
  });

  it("scales LTV by gross margin when provided", () => {
    expect(
      calculateLTV({
        averageOrderValueCents: 5_000,
        purchasesPerYear: 4,
        customerLifespanYears: 3,
        grossMarginPercent: 0.5,
      }),
    ).toBe(30_000);
  });

  it("returns null LTV:CAC when CAC is null or zero", () => {
    expect(calculateLTVtoCACRatio(30_000, null)).toBeNull();
    expect(calculateLTVtoCACRatio(30_000, 0)).toBeNull();
  });

  it("computes the LTV:CAC ratio", () => {
    expect(calculateLTVtoCACRatio(30_000, 10_000)).toBe(3);
  });
});

describe("calculateBurnRate / calculateRunwayMonths", () => {
  it("computes positive burn when spending exceeds income", () => {
    expect(calculateBurnRate(5_000, 8_000)).toBe(3_000);
  });

  it("computes negative burn (profit) when income exceeds spending", () => {
    expect(calculateBurnRate(9_000, 5_000)).toBe(-4_000);
  });

  it("returns null runway when the business is not burning cash", () => {
    expect(calculateRunwayMonths(100_000, 0)).toBeNull();
    expect(calculateRunwayMonths(100_000, -1_000)).toBeNull();
  });

  it("computes runway in months", () => {
    expect(calculateRunwayMonths(60_000, 10_000)).toBe(6);
  });
});

describe("calculateStartupCapital", () => {
  it("sums categories and applies contingency on the subtotal", () => {
    const result = calculateStartupCapital({
      oneTimeCents: 500_000,
      preLaunchCents: 200_000,
      workingCapitalCents: 300_000,
      contingencyPercent: 10,
    });
    expect(result.subtotalCents).toBe(1_000_000);
    expect(result.contingencyCents).toBe(100_000);
    expect(result.totalCents).toBe(1_100_000);
  });

  it("handles a zero contingency percent", () => {
    const result = calculateStartupCapital({
      oneTimeCents: 100_000,
      preLaunchCents: 0,
      workingCapitalCents: 0,
      contingencyPercent: 0,
    });
    expect(result.contingencyCents).toBe(0);
    expect(result.totalCents).toBe(100_000);
  });

  it("never applies negative contingency", () => {
    const result = calculateStartupCapital({
      oneTimeCents: 100_000,
      preLaunchCents: 0,
      workingCapitalCents: 0,
      contingencyPercent: -50,
    });
    expect(result.contingencyCents).toBe(0);
  });
});

describe("projectMonthlyPL / findBreakEvenMonth", () => {
  it("produces the requested number of months with no NaN/Infinity", () => {
    const rows = projectMonthlyPL({
      months: 12,
      startingUnitsPerMonth: 100,
      monthlyGrowthRate: 0.05,
      priceCents: 4_000,
      variableCostCents: 1_500,
      fixedCostsCentsPerMonth: 200_000,
      startingCashCents: 500_000,
    });

    expect(rows).toHaveLength(12);
    for (const row of rows) {
      for (const value of Object.values(row)) {
        expect(Number.isFinite(value)).toBe(true);
      }
    }
  });

  it("returns an empty array for zero months", () => {
    expect(
      projectMonthlyPL({
        months: 0,
        startingUnitsPerMonth: 100,
        monthlyGrowthRate: 0,
        priceCents: 1_000,
        variableCostCents: 500,
        fixedCostsCentsPerMonth: 0,
        startingCashCents: 0,
      }),
    ).toEqual([]);
  });

  it("finds the first month cumulative operating profit turns non-negative", () => {
    const rows = projectMonthlyPL({
      months: 6,
      startingUnitsPerMonth: 200,
      monthlyGrowthRate: 0,
      priceCents: 5_000,
      variableCostCents: 2_000,
      fixedCostsCentsPerMonth: 250_000,
      startingCashCents: 0,
    });
    // contribution margin/unit = 3000 * 200 units = 600,000 vs fixed 250,000 -> profitable month 1
    expect(findBreakEvenMonth(rows)).toBe(1);
  });

  it("returns null when the business never breaks even in the window", () => {
    const rows = projectMonthlyPL({
      months: 3,
      startingUnitsPerMonth: 10,
      monthlyGrowthRate: 0,
      priceCents: 1_000,
      variableCostCents: 900,
      fixedCostsCentsPerMonth: 500_000,
      startingCashCents: 0,
    });
    expect(findBreakEvenMonth(rows)).toBeNull();
  });

  it("applies seasonality multipliers cyclically", () => {
    const rows = projectMonthlyPL({
      months: 4,
      startingUnitsPerMonth: 100,
      monthlyGrowthRate: 0,
      priceCents: 1_000,
      variableCostCents: 0,
      fixedCostsCentsPerMonth: 0,
      startingCashCents: 0,
      seasonalityMultipliers: [1, 2],
    });
    expect(rows.map((r) => r.units)).toEqual([100, 200, 100, 200]);
  });
});
