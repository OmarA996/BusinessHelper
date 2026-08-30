"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";
import { createBusinessSchema } from "@/lib/validations/business";
import { unitsToCents } from "@/lib/format";

export interface CreateBusinessState {
  error?: string;
}

export async function createBusiness(
  _prevState: CreateBusinessState,
  formData: FormData,
): Promise<CreateBusinessState> {
  const user = await requireUser();

  const parsed = createBusinessSchema.safeParse({
    name: formData.get("name"),
    businessType: formData.get("businessType"),
    stage: formData.get("stage"),
    goal: formData.get("goal") || undefined,
    country: formData.get("country"),
    city: formData.get("city"),
    currency: formData.get("currency") || "USD",
    budget: formData.get("budget") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details and try again." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("businesses")
    .insert({
      owner_id: user.id,
      name: parsed.data.name || null,
      business_type: parsed.data.businessType,
      stage: parsed.data.stage,
      goal: parsed.data.goal ?? null,
      country: parsed.data.country || null,
      city: parsed.data.city || null,
      currency: parsed.data.currency,
      budget_cents: parsed.data.budget !== undefined ? unitsToCents(parsed.data.budget) : null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "We couldn't create your business. Please try again." };
  }

  redirect(`/businesses/${data.id}`);
}

export async function renameBusiness(businessId: string, name: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("businesses").update({ name }).eq("id", businessId);
  revalidatePath(`/businesses/${businessId}`);
}
