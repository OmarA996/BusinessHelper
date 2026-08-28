import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Building2 } from "lucide-react";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { listMyBusinesses } from "@/lib/data/business";
import { BUSINESS_TYPE_LABELS, BUSINESS_STAGE_LABELS } from "@/lib/data/business-types";

export const metadata: Metadata = { title: "My Businesses" };

export default async function BusinessesPage() {
  const businesses = await listMyBusinesses();

  return (
    <Container className="py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-semibold text-foreground">My Businesses</h1>
        <Button asChild size="sm">
          <Link href="/builder/new">
            <Plus className="h-4 w-4" />
            New business
          </Link>
        </Button>
      </div>

      {businesses.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Building2}
            title="No businesses yet"
            description="Start your first Business Builder workspace."
            action={
              <Button asChild>
                <Link href="/builder/new">Start Building</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {businesses.map((business) => (
            <Link
              key={business.id}
              href={`/businesses/${business.id}`}
              className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <p className="font-heading font-semibold text-foreground">
                {business.name || "Untitled business"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {BUSINESS_TYPE_LABELS[business.business_type]} &middot;{" "}
                {BUSINESS_STAGE_LABELS[business.stage]}
              </p>
              <div className="mt-4 flex items-center gap-2">
                <Progress value={business.readiness_score} className="h-1.5" />
                <span className="shrink-0 text-xs text-muted-foreground">
                  {business.readiness_score}%
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
