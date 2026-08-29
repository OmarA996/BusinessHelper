import "server-only";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { BuilderSectionKey, Tables } from "@/types/database";
import type { SectionCompletion } from "@/components/builder/step-indicator";
import { REQUIRED_FIELDS_BY_SECTION } from "@/lib/data/module-fields";

export type Business = Tables<"businesses">;

export async function listMyBusinesses(): Promise<Business[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("businesses")
    .select("*")
    .order("updated_at", { ascending: false });
  return data ?? [];
}

export async function getBusinessOrNotFound(businessId: string): Promise<Business> {
  const supabase = await createClient();
  const { data } = await supabase.from("businesses").select("*").eq("id", businessId).single();
  if (!data) notFound();
  return data;
}

export async function getAnswersMap(
  businessId: string,
  section: BuilderSectionKey,
): Promise<Record<string, string>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("business_answers")
    .select("field_key, value")
    .eq("business_id", businessId)
    .eq("section", section);

  const map: Record<string, string> = {};
  for (const row of data ?? []) {
    if (typeof row.value === "string") map[row.field_key] = row.value;
  }
  return map;
}

export async function getAssumptions(businessId: string, section: BuilderSectionKey) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("business_assumptions")
    .select("*")
    .eq("business_id", businessId)
    .eq("section", section)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAllAssumptions(businessId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("business_assumptions")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getExpenses(businessId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("business_expenses")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: true });
  return data ?? [];
}

export async function getRevenueAssumptions(businessId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("business_revenue_assumptions")
    .select("*")
    .eq("business_id", businessId)
    .maybeSingle();
  return data;
}

export async function getTasks(businessId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("business_tasks")
    .select("*")
    .eq("business_id", businessId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });
  return data ?? [];
}

export async function getCompetitors(businessId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("business_competitors")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: true });
  return data ?? [];
}

function completionFromAnswers(
  answers: Record<string, string>,
  requiredKeys: string[],
): SectionCompletion {
  const filled = requiredKeys.filter((key) => (answers[key] ?? "").trim().length > 0);
  if (filled.length === 0) return "not_started";
  if (filled.length === requiredKeys.length) return "complete";
  return "in_progress";
}

export interface BuilderCompletion {
  idea: SectionCompletion;
  customer: SectionCompletion;
  "value-proposition": SectionCompletion;
  market: SectionCompletion;
  "business-model": SectionCompletion;
  financials: SectionCompletion;
  marketing: SectionCompletion;
  launch: SectionCompletion;
  [key: string]: SectionCompletion | undefined;
}

export async function getBuilderCompletion(businessId: string): Promise<BuilderCompletion> {
  const [
    ideaAnswers,
    customerAnswers,
    valuePropAnswers,
    marketAnswers,
    businessModelAnswers,
    marketingAnswers,
    expenses,
    revenue,
    tasks,
  ] = await Promise.all([
    getAnswersMap(businessId, "idea"),
    getAnswersMap(businessId, "customer"),
    getAnswersMap(businessId, "value_proposition"),
    getAnswersMap(businessId, "market"),
    getAnswersMap(businessId, "business_model"),
    getAnswersMap(businessId, "marketing"),
    getExpenses(businessId),
    getRevenueAssumptions(businessId),
    getTasks(businessId),
  ]);

  const hasExpenses = expenses.length > 0;
  const hasPricing = !!revenue && revenue.price_cents > 0 && revenue.fixed_costs_cents > 0;
  let financials: SectionCompletion = "not_started";
  if (hasExpenses && hasPricing) financials = "complete";
  else if (hasExpenses || hasPricing) financials = "in_progress";

  const preLaunchTasks = tasks.filter((t) => t.phase === "pre_launch");
  let launch: SectionCompletion = "not_started";
  if (preLaunchTasks.length > 0) {
    launch = preLaunchTasks.every((t) => t.status === "done") ? "complete" : "in_progress";
  } else if (tasks.length > 0) {
    launch = "in_progress";
  }

  return {
    idea: completionFromAnswers(ideaAnswers, REQUIRED_FIELDS_BY_SECTION.idea ?? []),
    customer: completionFromAnswers(customerAnswers, REQUIRED_FIELDS_BY_SECTION.customer ?? []),
    "value-proposition": completionFromAnswers(
      valuePropAnswers,
      REQUIRED_FIELDS_BY_SECTION.value_proposition ?? [],
    ),
    market: completionFromAnswers(marketAnswers, REQUIRED_FIELDS_BY_SECTION.market ?? []),
    "business-model": completionFromAnswers(
      businessModelAnswers,
      REQUIRED_FIELDS_BY_SECTION.business_model ?? [],
    ),
    financials,
    marketing: completionFromAnswers(marketingAnswers, REQUIRED_FIELDS_BY_SECTION.marketing ?? []),
    launch,
  };
}
