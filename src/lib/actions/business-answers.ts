"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";
import { saveAnswerSchema, saveAssumptionSchema } from "@/lib/validations/business";
import { builderSectionToRouteId } from "@/lib/data/builder-sections";
import { updateReadinessScore } from "@/lib/data/readiness";

export interface SaveResult {
  ok: boolean;
  error?: string;
}

export async function saveAnswer(input: {
  businessId: string;
  section: string;
  fieldKey: string;
  value: string;
}): Promise<SaveResult> {
  await requireUser();
  const parsed = saveAnswerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("business_answers").upsert(
    {
      business_id: parsed.data.businessId,
      section: parsed.data.section,
      field_key: parsed.data.fieldKey,
      value: parsed.data.value,
    },
    { onConflict: "business_id,section,field_key" },
  );

  if (error) return { ok: false, error: "Couldn't save — please try again." };

  await updateReadinessScore(parsed.data.businessId);
  revalidatePath(`/businesses/${parsed.data.businessId}/${builderSectionToRouteId(parsed.data.section)}`);
  revalidatePath(`/businesses/${parsed.data.businessId}`);
  return { ok: true };
}

export async function saveAssumption(input: {
  businessId: string;
  section: string;
  label: string;
  value: string;
  evidenceStatus: string;
  confidence: string;
  validationMethod?: string;
}): Promise<SaveResult> {
  await requireUser();
  const parsed = saveAssumptionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("business_assumptions").insert({
    business_id: parsed.data.businessId,
    section: parsed.data.section,
    label: parsed.data.label,
    value: parsed.data.value,
    evidence_status: parsed.data.evidenceStatus,
    confidence: parsed.data.confidence,
    validation_method: parsed.data.validationMethod || null,
  });

  if (error) return { ok: false, error: "Couldn't save — please try again." };

  revalidatePath(`/businesses/${parsed.data.businessId}/${builderSectionToRouteId(parsed.data.section)}`);
  revalidatePath(`/businesses/${parsed.data.businessId}/blueprint`);
  return { ok: true };
}

export async function deleteAssumption(businessId: string, assumptionId: string, routeId: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("business_assumptions").delete().eq("id", assumptionId);
  revalidatePath(`/businesses/${businessId}/${routeId}`);
}
