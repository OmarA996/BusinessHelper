import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { EmptyState } from "@/components/shared/empty-state";
import { BlueprintActions } from "@/components/builder/blueprint-actions";
import {
  getBusinessOrNotFound,
  getBuilderCompletion,
  getAnswersMap,
  getAllAssumptions,
  getExpenses,
  getRevenueAssumptions,
  getCompetitors,
  getTasks,
} from "@/lib/data/business";
import { buildBlueprint } from "@/lib/blueprint/build";

export const metadata: Metadata = { title: "Business Blueprint" };

export default async function BlueprintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [
    business,
    completion,
    ideaAnswers,
    customerAnswers,
    valuePropAnswers,
    marketAnswers,
    competitors,
    businessModelAnswers,
    marketingAnswers,
    assumptions,
    expenses,
    revenue,
    tasks,
  ] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
    getAnswersMap(id, "idea"),
    getAnswersMap(id, "customer"),
    getAnswersMap(id, "value_proposition"),
    getAnswersMap(id, "market"),
    getCompetitors(id),
    getAnswersMap(id, "business_model"),
    getAnswersMap(id, "marketing"),
    getAllAssumptions(id),
    getExpenses(id),
    getRevenueAssumptions(id),
    getTasks(id),
  ]);

  const blueprint = buildBlueprint({
    business,
    ideaAnswers,
    customerAnswers,
    valuePropAnswers,
    marketAnswers,
    competitors,
    businessModelAnswers,
    marketingAnswers,
    assumptions,
    expenses,
    revenue,
    tasks,
  });

  const isEmpty = blueprint.sections.length <= 1;

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} completion={completion} />}
    >
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4 print:hidden">
        <SectionHeader
          title="Business Blueprint"
          description="Assembled automatically from what you've filled in — nothing here is invented."
        />
        <BlueprintActions markdown={blueprint.markdown} />
      </div>

      {isEmpty ? (
        <EmptyState
          icon={FileText}
          title="Your blueprint is still empty"
          description="Fill in the Idea, Customer, and Value Proposition modules to start seeing your blueprint take shape."
        />
      ) : (
        <article className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-heading">
          <h1>{blueprint.title}</h1>
          {blueprint.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </section>
          ))}
          <section>
            <h2>Next Actions</h2>
            <ol>
              {blueprint.nextActions.map((action) => (
                <li key={action}>{action}</li>
              ))}
            </ol>
          </section>
        </article>
      )}
    </BuilderShell>
  );
}
