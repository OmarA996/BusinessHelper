import type { Metadata } from "next";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { QuestionCard } from "@/components/builder/question-card";
import { AnswerField } from "@/components/builder/answer-field";
import { ChannelSelector } from "@/components/builder/channel-selector";
import { MarketingFunnel } from "@/components/builder/marketing-funnel";
import { AssumptionTracker } from "@/components/builder/assumption-tracker";
import {
  getBusinessOrNotFound,
  getBuilderCompletion,
  getAnswersMap,
  getAssumptions,
} from "@/lib/data/business";
import { MARKETING_FIELDS } from "@/lib/data/module-fields";

export const metadata: Metadata = { title: "Marketing" };

export default async function MarketingModulePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [business, completion, answers, assumptions] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
    getAnswersMap(id, "marketing"),
    getAssumptions(id, "marketing"),
  ]);

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} activeSectionId="marketing" completion={completion} />}
    >
      <SectionHeader
        eyebrow="Module 9"
        title="Marketing Strategy"
        description="Plan how customers will find you and why they'll choose you — starting with one channel proven, not seven at once."
      />

      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="font-medium text-foreground">Acquisition channels</p>
          <p className="mt-1 mb-3 text-sm text-muted-foreground">
            Select where you plan to find customers — you can change this later.
          </p>
          <ChannelSelector businessId={id} defaultValue={answers.channels ?? ""} />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-foreground">The funnel</p>
          <MarketingFunnel />
        </div>

        {MARKETING_FIELDS.map((field) => (
          <QuestionCard
            key={field.key}
            question={field.question}
            whyItMatters={field.whyItMatters}
            example={field.example}
          >
            <AnswerField
              businessId={id}
              section="marketing"
              fieldKey={field.key}
              type={field.type}
              defaultValue={answers[field.key] ?? ""}
            />
          </QuestionCard>
        ))}

        <AssumptionTracker
          businessId={id}
          section="marketing"
          routeId="marketing"
          assumptions={assumptions}
        />
      </div>
    </BuilderShell>
  );
}
