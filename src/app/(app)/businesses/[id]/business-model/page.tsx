import type { Metadata } from "next";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { SectionHeader } from "@/components/builder/section-header";
import { QuestionCard } from "@/components/builder/question-card";
import { AnswerField } from "@/components/builder/answer-field";
import { BusinessModelCanvas } from "@/components/builder/business-model-canvas";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getBusinessOrNotFound, getBuilderCompletion, getAnswersMap } from "@/lib/data/business";
import { BUSINESS_MODEL_FIELDS } from "@/lib/data/module-fields";

export const metadata: Metadata = { title: "Business Model" };

export default async function BusinessModelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [business, completion, answers] = await Promise.all([
    getBusinessOrNotFound(id),
    getBuilderCompletion(id),
    getAnswersMap(id, "business_model"),
  ]);

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={
        <StepIndicator businessId={id} activeSectionId="business-model" completion={completion} />
      }
    >
      <SectionHeader
        eyebrow="Module 5"
        title="Business Model"
        description="Map how the business creates, delivers, and captures value — based on the Business Model Canvas."
      />

      <Tabs defaultValue="guided">
        <TabsList>
          <TabsTrigger value="guided">Guided</TabsTrigger>
          <TabsTrigger value="canvas">Canvas</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="guided" className="mt-6 space-y-4">
          {BUSINESS_MODEL_FIELDS.map((field) => (
            <QuestionCard
              key={field.key}
              question={field.question}
              whyItMatters={field.whyItMatters}
              example={field.example}
            >
              <AnswerField
                businessId={id}
                section="business_model"
                fieldKey={field.key}
                type={field.type}
                defaultValue={answers[field.key] ?? ""}
              />
            </QuestionCard>
          ))}
        </TabsContent>

        <TabsContent value="canvas" className="mt-6">
          <BusinessModelCanvas answers={answers} />
        </TabsContent>

        <TabsContent value="summary" className="mt-6">
          <dl className="space-y-4 rounded-xl border border-border bg-card p-5">
            {BUSINESS_MODEL_FIELDS.map((field) => (
              <div key={field.key}>
                <dt className="text-sm font-medium text-foreground">{field.question}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">
                  {answers[field.key] || "Not filled in yet."}
                </dd>
              </div>
            ))}
          </dl>
        </TabsContent>
      </Tabs>
    </BuilderShell>
  );
}
