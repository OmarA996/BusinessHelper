import type { Metadata } from "next";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { LaunchPlanEditor } from "@/components/builder/launch-plan-editor";
import { getBusinessOrNotFound, getBuilderCompletion, getTasks } from "@/lib/data/business";

export const metadata: Metadata = { title: "Launch Plan" };

export default async function LaunchPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [business, completion, tasks] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
    getTasks(id),
  ]);

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} activeSectionId="launch" completion={completion} />}
    >
      <SectionHeader
        eyebrow="Module 11"
        title="Launch Plan"
        description="Turn your plan into a concrete pre-launch, launch, and post-launch checklist."
      />
      <LaunchPlanEditor businessId={id} initialTasks={tasks} />
    </BuilderShell>
  );
}
