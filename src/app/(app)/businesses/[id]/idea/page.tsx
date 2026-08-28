import type { Metadata } from "next";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { QuestionCard } from "@/components/builder/question-card";
import { AnswerField } from "@/components/builder/answer-field";
import { getBusinessOrNotFound, getBuilderCompletion, getAnswersMap } from "@/lib/data/business";
import { IDEA_FIELDS } from "@/lib/data/module-fields";

export const metadata: Metadata = { title: "Idea" };

export default async function IdeaModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [business, completion, answers] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
    getAnswersMap(id, "idea"),
  ]);

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} activeSectionId="idea" completion={completion} />}
    >
      <SectionHeader
        eyebrow="Module 1"
        title="Business Idea"
        description="Turn a vague idea into a clearly defined business concept. There are no wrong answers here — you can refine these later."
      />
      <div className="space-y-4">
        {IDEA_FIELDS.map((field) => (
          <QuestionCard
            key={field.key}
            question={field.question}
            whyItMatters={field.whyItMatters}
            example={field.example}
          >
            <AnswerField
              businessId={id}
              section="idea"
              fieldKey={field.key}
              type={field.type}
              defaultValue={answers[field.key] ?? ""}
            />
          </QuestionCard>
        ))}
      </div>
    </BuilderShell>
  );
}
