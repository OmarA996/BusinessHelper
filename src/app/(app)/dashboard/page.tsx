import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { requireUser } from "@/lib/supabase/auth";
import { listMyBusinesses, getBuilderCompletion } from "@/lib/data/business";
import { BUILDER_NAV_SECTIONS } from "@/lib/data/builder-sections";
import { BUSINESS_TYPE_LABELS } from "@/lib/data/business-types";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const businesses = await listMyBusinesses();

  const firstName = (user.user_metadata?.full_name as string | undefined)?.split(" ")[0];
  const greeting = firstName ? `Good to see you, ${firstName}.` : "Good to see you.";

  if (businesses.length === 0) {
    return (
      <Container className="py-16">
        <h1 className="font-heading text-2xl font-semibold text-foreground">{greeting}</h1>
        <div className="mt-8">
          <EmptyState
            icon={Building2}
            title="You haven't started a business yet"
            description="Tell us about your idea and we'll set up your Business Builder workspace."
            action={
              <Button asChild>
                <Link href="/builder/new">
                  Start Building
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            }
          />
        </div>
      </Container>
    );
  }

  const primary = businesses[0];
  const completion = await getBuilderCompletion(primary.id);
  const builtSections = BUILDER_NAV_SECTIONS.filter((s) => s.status === "built");
  const nextSection = builtSections.find(
    (s) => completion[s.id as keyof typeof completion] !== "complete",
  );

  return (
    <Container className="py-16">
      <h1 className="font-heading text-2xl font-semibold text-foreground">{greeting}</h1>

      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Your business
            </p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">
              {primary.name || "Untitled business"}
            </p>
            <p className="text-sm text-muted-foreground">
              {BUSINESS_TYPE_LABELS[primary.business_type]}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Readiness</p>
            <p className="font-heading text-2xl font-semibold text-primary">
              {primary.readiness_score}%
            </p>
          </div>
        </div>
        <Progress value={primary.readiness_score} className="mt-4 h-1.5" />

        <div className="mt-6 rounded-xl bg-muted/40 p-4">
          {nextSection ? (
            <>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Next recommended step
              </p>
              <p className="mt-1 font-medium text-foreground">{nextSection.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{nextSection.description}</p>
              <Button asChild size="sm" className="mt-3">
                <Link href={`/businesses/${primary.id}/${nextSection.id}`}>
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </>
          ) : (
            <>
              <p className="font-medium text-foreground">
                You&apos;ve completed everything available right now.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Market, Business Model, Marketing, Operations, and Launch Plan are coming in a
                future update. In the meantime, generate your Business Blueprint from what
                you&apos;ve built so far.
              </p>
              <Button asChild size="sm" className="mt-3">
                <Link href={`/businesses/${primary.id}/blueprint`}>
                  View Blueprint
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </>
          )}
        </div>

        <Link
          href={`/businesses/${primary.id}`}
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          Open full workspace →
        </Link>
      </div>

      {businesses.length > 1 ? (
        <div className="mt-8">
          <Link href="/businesses" className="text-sm font-medium text-primary hover:underline">
            View all {businesses.length} businesses →
          </Link>
        </div>
      ) : null}
    </Container>
  );
}
