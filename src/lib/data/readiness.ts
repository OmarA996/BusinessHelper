import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getBuilderCompletion } from "@/lib/data/business";
import { BUILDER_NAV_SECTIONS } from "@/lib/data/builder-sections";

/**
 * Business Readiness = the share of the full Blueprint's sections that
 * are complete. Deliberately not "success probability" — see spec §29.
 * Sections not built yet in this MVP (market, business model, marketing,
 * operations, launch) always count as not-started, so the score stays
 * honest about what's actually been done rather than inflating it.
 */
export async function computeReadinessScore(businessId: string): Promise<number> {
  const completion = await getBuilderCompletion(businessId);
  const totalSections = BUILDER_NAV_SECTIONS.length;
  const completedSections = Object.values(completion).filter((state) => state === "complete").length;
  return Math.round((completedSections / totalSections) * 100);
}

export async function updateReadinessScore(businessId: string): Promise<number> {
  const score = await computeReadinessScore(businessId);
  const supabase = await createClient();
  await supabase.from("businesses").update({ readiness_score: score }).eq("id", businessId);
  return score;
}
