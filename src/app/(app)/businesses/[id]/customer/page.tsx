import type { Metadata } from "next";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { QuestionCard } from "@/components/builder/question-card";
import { AnswerField } from "@/components/builder/answer-field";
import { AssumptionTracker } from "@/components/builder/assumption-tracker";
import {
  getBusinessOrNotFound,
  getBuilderCompletion,
  getAnswersMap,
  getAssumptions,
} from "@/lib/data/business";
import { CUSTOMER_FIELDS } from "@/lib/data/module-fields";

export const metadata: Metadata = { title: "Customer" };

export default async function CustomerModulePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [business, completion, answers, assumptions] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
    getAnswersMap(id, "customer"),
    getAssumptions(id, "customer"),
  ]);

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} activeSectionId="customer" completion={completion} />}
    >
      <SectionHeader
        eyebrow="Module 2"
        title="Customer"
        description="Your business becomes much easier to build once you know exactly who you're serving."
      />
      <div className="space-y-4">
        {CUSTOMER_FIELDS.map((field) => (
          <QuestionCard
            key={field.key}
            question={field.question}
            whyItMatters={field.whyItMatters}
            example={field.example}
          >
            <AnswerField
              businessId={id}
              section="customer"
              fieldKey={field.key}
              type={field.type}
              defaultValue={answers[field.key] ?? ""}
            />
          </QuestionCard>
        ))}

        <AssumptionTracker
          businessId={id}
          section="customer"
          routeId="customer"
          assumptions={assumptions}
        />
      </div>
    </BuilderShell>
  );
}
