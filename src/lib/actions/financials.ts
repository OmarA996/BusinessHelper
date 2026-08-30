"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";
import { updateReadinessScore } from "@/lib/data/readiness";
import { z } from "zod";

const expenseCategorySchema = z.enum(["one_time", "pre_launch", "working_capital"]);

export async function addExpense(input: {
  businessId: string;
  category: "one_time" | "pre_launch" | "working_capital";
  name: string;
  amountCents: number;
}) {
  await requireUser();
  const parsed = z
    .object({
      businessId: z.uuid(),
      category: expenseCategorySchema,
      name: z.string().trim().max(160),
      amountCents: z.number().int().min(0),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false as const };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_expenses")
    .insert({
      business_id: parsed.data.businessId,
      category: parsed.data.category,
      name: parsed.data.name || "Untitled expense",
      amount_cents: parsed.data.amountCents,
    })
    .select("id")
    .single();

  if (error) return { ok: false as const };

  await updateReadinessScore(parsed.data.businessId);
  revalidatePath(`/businesses/${parsed.data.businessId}/financials/startup-costs`);
  revalidatePath(`/businesses/${parsed.data.businessId}`);
  return { ok: true as const, id: data.id };
}

export async function updateExpense(
  businessId: string,
  expenseId: string,
  fields: { name?: string; amountCents?: number },
) {
  await requireUser();
  const supabase = await createClient();
  await supabase
    .from("business_expenses")
    .update({
      ...(fields.name !== undefined ? { name: fields.name } : {}),
      ...(fields.amountCents !== undefined ? { amount_cents: fields.amountCents } : {}),
    })
    .eq("id", expenseId);

  revalidatePath(`/businesses/${businessId}/financials/startup-costs`);
}

export async function deleteExpense(businessId: string, expenseId: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("business_expenses").delete().eq("id", expenseId);
  await updateReadinessScore(businessId);
  revalidatePath(`/businesses/${businessId}/financials/startup-costs`);
  revalidatePath(`/businesses/${businessId}`);
}

export async function updateContingencyPercent(businessId: string, contingencyPercent: number) {
  await requireUser();
  const supabase = await createClient();
  await supabase
    .from("business_revenue_assumptions")
    .upsert(
      { business_id: businessId, contingency_percent: contingencyPercent },
      { onConflict: "business_id" },
    );
  revalidatePath(`/businesses/${businessId}/financials/startup-costs`);
}

const revenueAssumptionsSchema = z.object({
  businessId: z.uuid(),
  priceCents: z.number().int().min(0),
  variableCostCents: z.number().int().min(0),
  fixedCostsCents: z.number().int().min(0),
  targetMonthlyUnits: z.number().int().min(0).nullable(),
});

export async function saveRevenueAssumptions(input: {
  businessId: string;
  priceCents: number;
  variableCostCents: number;
  fixedCostsCents: number;
  targetMonthlyUnits: number | null;
}) {
  await requireUser();
  const parsed = revenueAssumptionsSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const };

  const supabase = await createClient();
  const { error } = await supabase.from("business_revenue_assumptions").upsert(
    {
      business_id: parsed.data.businessId,
      price_cents: parsed.data.priceCents,
      variable_cost_cents: parsed.data.variableCostCents,
      fixed_costs_cents: parsed.data.fixedCostsCents,
      target_monthly_units: parsed.data.targetMonthlyUnits,
    },
    { onConflict: "business_id" },
  );

  if (error) return { ok: false as const };

  await updateReadinessScore(parsed.data.businessId);
  revalidatePath(`/businesses/${parsed.data.businessId}/financials/break-even`);
  revalidatePath(`/businesses/${parsed.data.businessId}`);
  return { ok: true as const };
}

const growthAssumptionsSchema = z.object({
  businessId: z.uuid(),
  targetMonthlyUnits: z.number().int().min(0),
  monthlyGrowthRate: z.number().min(-1).max(5),
  startingCashCents: z.number().int().min(0),
});

export async function saveGrowthAssumptions(input: {
  businessId: string;
  targetMonthlyUnits: number;
  monthlyGrowthRate: number;
  startingCashCents: number;
}) {
  await requireUser();
  const parsed = growthAssumptionsSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const };

  const supabase = await createClient();
  const { error } = await supabase.from("business_revenue_assumptions").upsert(
    {
      business_id: parsed.data.businessId,
      target_monthly_units: parsed.data.targetMonthlyUnits,
      monthly_growth_rate: parsed.data.monthlyGrowthRate,
      starting_cash_cents: parsed.data.startingCashCents,
    },
    { onConflict: "business_id" },
  );

  if (error) return { ok: false as const };
  revalidatePath(`/businesses/${parsed.data.businessId}/financials/projections`);
  revalidatePath(`/businesses/${parsed.data.businessId}/financials/break-even`);
  return { ok: true as const };
}
