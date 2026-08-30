"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";

export async function addCompetitor(businessId: string) {
  await requireUser();
  const parsed = z.uuid().safeParse(businessId);
  if (!parsed.success) return { ok: false as const };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_competitors")
    .insert({ business_id: businessId, name: "" })
    .select("id")
    .single();

  if (error) return { ok: false as const };
  revalidatePath(`/businesses/${businessId}/market`);
  return { ok: true as const, id: data.id };
}

const updatableFields = [
  "name",
  "category",
  "target_customer",
  "strengths",
  "weaknesses",
  "positioning",
  "source_url",
] as const;

export async function updateCompetitor(
  businessId: string,
  competitorId: string,
  field: (typeof updatableFields)[number],
  value: string,
) {
  await requireUser();
  if (!updatableFields.includes(field)) return;
  const supabase = await createClient();
  const normalized = value || null;
  const query = supabase.from("business_competitors");

  switch (field) {
    case "name":
      await query.update({ name: normalized ?? "" }).eq("id", competitorId);
      break;
    case "category":
      await query.update({ category: normalized }).eq("id", competitorId);
      break;
    case "target_customer":
      await query.update({ target_customer: normalized }).eq("id", competitorId);
      break;
    case "strengths":
      await query.update({ strengths: normalized }).eq("id", competitorId);
      break;
    case "weaknesses":
      await query.update({ weaknesses: normalized }).eq("id", competitorId);
      break;
    case "positioning":
      await query.update({ positioning: normalized }).eq("id", competitorId);
      break;
    case "source_url":
      await query.update({ source_url: normalized }).eq("id", competitorId);
      break;
  }
  revalidatePath(`/businesses/${businessId}/market`);
}

export async function updateCompetitorPrice(
  businessId: string,
  competitorId: string,
  priceCents: number | null,
) {
  await requireUser();
  const supabase = await createClient();
  await supabase
    .from("business_competitors")
    .update({ price_cents: priceCents })
    .eq("id", competitorId);
  revalidatePath(`/businesses/${businessId}/market`);
}

export async function deleteCompetitor(businessId: string, competitorId: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("business_competitors").delete().eq("id", competitorId);
  revalidatePath(`/businesses/${businessId}/market`);
}
