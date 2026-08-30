import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PLANS } from "@/lib/data/plans";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Free to start. Upgrade when you need deeper analysis, exports, and collaboration.",
};

export default function PricingPage() {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="font-heading text-3xl font-semibold text-foreground sm:text-4xl">
          Simple pricing, useful from day one
        </h1>
        <p className="mt-3 text-muted-foreground">
          The free plan is genuinely useful on its own. Upgrade for deeper analysis, exports, and
          collaboration — not for the basic ability to plan your business.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.key}
            className={cn(
              "flex flex-col rounded-2xl border p-6",
              plan.highlighted ? "border-primary shadow-md" : "border-border",
            )}
          >
            {plan.highlighted ? (
              <span className="mb-3 inline-flex w-fit items-center rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                Most popular
              </span>
            ) : null}
            <p className="font-heading text-lg font-semibold text-foreground">{plan.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
            <p className="mt-5">
              <span className="font-heading text-3xl font-semibold text-foreground">
                {plan.monthlyPrice === 0 ? "$0" : `$${plan.monthlyPrice}`}
              </span>
              {plan.monthlyPrice !== 0 ? (
                <span className="text-sm text-muted-foreground"> / month</span>
              ) : null}
            </p>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-6" variant={plan.highlighted ? "default" : "outline"}>
              <Link href={plan.key === "free" ? "/builder/new" : `/signup?plan=${plan.key}`}>
                {plan.cta}
              </Link>
            </Button>
            {plan.key !== "free" ? (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Billing isn&apos;t connected yet — sign up free and we&apos;ll notify you at launch.
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </Container>
  );
}
