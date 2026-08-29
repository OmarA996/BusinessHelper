import type { Metadata } from "next";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { QuestionCard } from "@/components/builder/question-card";
import { AnswerField } from "@/components/builder/answer-field";
import { CompetitorEditor } from "@/components/builder/competitor-editor";
import {
  getBusinessOrNotFound,
  getBuilderCompletion,
  getAnswersMap,
  getCompetitors,
} from "@/lib/data/business";
import { MARKET_FIELDS } from "@/lib/data/module-fields";

export const metadata: Metadata = { title: "Market" };

export default async function MarketModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [business, completion, answers, competitors] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
    getAnswersMap(id, "market"),
    getCompetitors(id),
  ]);

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} activeSectionId="market" completion={completion} />}
    >
      <SectionHeader
        eyebrow="Module 4"
        title="Market & Competition"
        description="Understand your market and how you compare to the businesses your customers already consider."
      />

      <div className="space-y-4">
        {MARKET_FIELDS.map((field) => (
          <QuestionCard
            key={field.key}
            question={field.question}
            whyItMatters={field.whyItMatters}
            example={field.example}
          >
            <AnswerField
              businessId={id}
              section="market"
              fieldKey={field.key}
              type={field.type}
              defaultValue={answers[field.key] ?? ""}
            />
          </QuestionCard>
        ))}
      </div>

      <div className="mt-8">
        <p className="font-medium text-foreground">Competitors</p>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          Include the customer&apos;s current default too — doing nothing, or a DIY workaround, is
          often the real competitor.
        </p>
        <CompetitorEditor businessId={id} currency={business.currency} initialCompetitors={competitors} />
      </div>
    </BuilderShell>
  );
}
