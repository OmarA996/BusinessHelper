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
import { VALUE_PROP_FIELDS } from "@/lib/data/module-fields";

export const metadata: Metadata = { title: "Value Proposition" };

export default async function ValuePropositionModulePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [business, completion, ideaAnswers, customerAnswers, answers, assumptions] =
    await Promise.all([
      getBusinessOrNotFound(id),
      getBuilderCompletion(id),
      getAnswersMap(id, "idea"),
      getAnswersMap(id, "customer"),
      getAnswersMap(id, "value_proposition"),
      getAssumptions(id, "value_proposition"),
    ]);

  const hasContext = ideaAnswers.product_service || customerAnswers.primary_customer;
  const draftStatement = [
    `For ${customerAnswers.primary_customer || "[your customer]"},`,
    `who ${customerAnswers.problem_frequency || "[has this problem]"},`,
    `our ${ideaAnswers.product_service || "[product/service]"} provides ${answers.benefit || "[benefit]"},`,
    `unlike ${answers.alternative || "[the alternative]"},`,
    `because ${answers.differentiation || "[reason to believe you]"}.`,
  ].join(" ");

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={
        <StepIndicator businessId={id} activeSectionId="value-proposition" completion={completion} />
      }
    >
      <SectionHeader
        eyebrow="Module 3"
        title="Value Proposition"
        description="Say clearly why a customer would choose you — specific enough that a competitor couldn't say the same sentence."
      />

      {!hasContext ? (
        <p className="mb-6 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
          Fill in the Idea and Customer modules first — this module builds directly on those
          answers.
        </p>
      ) : null}

      <div className="space-y-4">
        {VALUE_PROP_FIELDS.map((field) => (
          <QuestionCard
            key={field.key}
            question={field.question}
            whyItMatters={field.whyItMatters}
            example={field.example}
          >
            <AnswerField
              businessId={id}
              section="value_proposition"
              fieldKey={field.key}
              type={field.type}
              defaultValue={answers[field.key] ?? ""}
            />
          </QuestionCard>
        ))}

        <QuestionCard
          question="Your value proposition statement"
          whyItMatters="Drafted from your answers above — edit it until it reads the way you'd actually say it out loud, then it's yours."
        >
          <AnswerField
            businessId={id}
            section="value_proposition"
            fieldKey="statement"
            defaultValue={answers.statement || draftStatement}
          />
        </QuestionCard>

        <AssumptionTracker
          businessId={id}
          section="value_proposition"
          routeId="value-proposition"
          assumptions={assumptions}
        />
      </div>
    </BuilderShell>
  );
}
