import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Circle } from "lucide-react";
import { BuilderShell } from "@/components/builder/builder-shell";
import { StepIndicator } from "@/components/builder/step-indicator";
import { Button } from "@/components/ui/button";
import { getBusinessOrNotFound, getBuilderCompletion } from "@/lib/data/business";
import { BUILDER_NAV_SECTIONS } from "@/lib/data/builder-sections";
import { BUSINESS_TYPE_LABELS, BUSINESS_STAGE_LABELS } from "@/lib/data/business-types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Business Overview" };

export default async function BusinessOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const business = await getBusinessOrNotFound(id);
  const completion = await getBuilderCompletion(id);

  return (
    <BuilderShell
      businessId={id}
      businessName={business.name || "Untitled business"}
      readinessScore={business.readiness_score}
      sidebar={<StepIndicator businessId={id} completion={completion} />}
    >
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            {business.name || "Untitled business"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {BUSINESS_TYPE_LABELS[business.business_type]} &middot;{" "}
            {BUSINESS_STAGE_LABELS[business.stage]}
            {business.country ? ` · ${business.country}` : ""}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={`/businesses/${id}/blueprint`}>View Business Blueprint</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {BUILDER_NAV_SECTIONS.map((section) => {
          const state =
            section.status === "planned"
              ? "planned"
              : (completion[section.id as keyof typeof completion] ?? "not_started");

          return (
            <Link
              key={section.id}
              href={`/businesses/${id}/${section.id}`}
              className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between">
                <p className="font-medium text-foreground">{section.label}</p>
                {state === "complete" ? (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success text-success-foreground">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                ) : state === "planned" ? (
                  <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Soon
                  </span>
                ) : (
                  <Circle
                    className={cn(
                      "h-4 w-4",
                      state === "in_progress" ? "text-warning" : "text-muted-foreground/40",
                    )}
                  />
                )}
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">{section.description}</p>
              {section.status === "built" ? (
                <span className="mt-3 flex items-center gap-1 text-sm font-medium text-primary">
                  {state === "not_started" ? "Start" : "Continue"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </BuilderShell>
  );
}
