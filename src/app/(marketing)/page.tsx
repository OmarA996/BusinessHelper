import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, Circle, Lightbulb, Users, Compass, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { TemplateCard } from "@/components/marketing/template-card";
import { ArticleCard } from "@/components/marketing/article-card";
import { TEMPLATES } from "@/lib/data/templates";
import { getAllArticles } from "@/lib/data/academy";

export const metadata: Metadata = {
  title: "Turn your idea into a real business",
  description:
    "Build your business step by step — define your idea, understand your customers, validate your market, model your finances, plan your marketing, and create your launch roadmap.",
};

const HOW_IT_WORKS = [
  {
    icon: Lightbulb,
    title: "Tell us about your idea",
    description: "Answer plain-language questions — no business jargon required.",
  },
  {
    icon: Compass,
    title: "Build your business model",
    description: "See who you serve, what you offer, and how you make money.",
  },
  {
    icon: Users,
    title: "Understand your numbers",
    description: "Startup costs, pricing, and your break-even point — calculated for you.",
  },
  {
    icon: Rocket,
    title: "Launch with a clear plan",
    description: "Walk away with a business blueprint and a concrete next step.",
  },
];

export default function HomePage() {
  const featuredTemplates = TEMPLATES.slice(0, 4);
  const featuredArticles = getAllArticles().slice(0, 3);

  return (
    <>
      <section className="border-b border-border">
        <Container className="grid items-center gap-14 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              A guided workspace, not a blank page
            </span>
            <h1 className="mt-5 font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Turn your idea into a real business.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Build your business step by step — from idea and market research to financials,
              marketing, and launch.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/builder/new">
                  Start Building
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/templates">Explore Templates</Link>
              </Button>
            </div>
          </div>

          <BlueprintPreview />
        </Container>
      </section>

      <section className="border-b border-border py-16">
        <Container>
          <div className="mb-10 max-w-xl">
            <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
              How it works
            </h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step, index) => (
              <div key={step.title}>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <step.icon className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-semibold text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-1 font-medium text-foreground">{step.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-b border-border py-16">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
              Build more than a business plan.
            </h2>
            <p className="mt-4 text-muted-foreground">
              The Business Builder is a living workspace — not a document you write once and
              forget. It tracks your progress, keeps your assumptions honest, calculates your
              numbers, and turns your answers into a coherent, actionable plan as you go.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Questions in plain language, with examples — not blank fields",
                "Every calculation shown transparently, never a black box",
                "Assumptions tracked separately from evidence you've actually gathered",
                "A launch checklist generated from your own answers",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8">
              <Link href="/builder/new">
                Start Building
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="rounded-2xl border border-border bg-muted/30 p-8">
            <p className="text-sm font-medium text-foreground">Your Business Readiness</p>
            <p className="mt-2 font-heading text-4xl font-semibold text-primary">72<span className="text-xl text-muted-foreground"> / 100</span></p>
            <div className="mt-6 space-y-2 text-sm">
              <p className="font-medium text-success">Strong</p>
              <p className="text-muted-foreground">✓ Clear target customer</p>
              <p className="text-muted-foreground">✓ Clear offer</p>
              <p className="text-muted-foreground">✓ Positive unit economics</p>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <p className="font-medium text-warning">Needs attention</p>
              <p className="text-muted-foreground">! Limited customer evidence</p>
              <p className="text-muted-foreground">! High dependency on paid acquisition</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-border py-16">
        <Container>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
                Practical templates, built in
              </h2>
              <p className="mt-2 text-muted-foreground">
                Every template connects back to the Builder — no juggling spreadsheets.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/templates">Explore all templates</Link>
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTemplates.map((template) => (
              <TemplateCard key={template.slug} template={template} />
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
                Business Academy
              </h2>
              <p className="mt-2 text-muted-foreground">
                Practical, example-driven guides — every article links to the calculator or
                template it&apos;s talking about.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/academy">Browse the Academy</Link>
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredArticles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

function BlueprintPreview() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="font-heading text-sm font-semibold text-foreground">Business Blueprint</p>
        <span className="text-xs text-muted-foreground">62% complete</span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full w-[62%] rounded-full bg-primary" />
      </div>

      <div className="mt-5 space-y-2 text-sm">
        {[
          { label: "Business Idea", done: true },
          { label: "Customer", done: true },
          { label: "Value Proposition", done: true },
          { label: "Business Model", done: true },
          { label: "Financials", done: false, active: true },
          { label: "Marketing", done: false },
          { label: "Operations", done: false },
          { label: "Launch", done: false },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2.5">
            {item.done ? (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-success text-success-foreground">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            ) : (
              <Circle
                className={
                  item.active
                    ? "h-3.5 w-3.5 text-warning"
                    : "h-3.5 w-3.5 text-muted-foreground/40"
                }
              />
            )}
            <span className={item.done ? "text-foreground" : "text-muted-foreground"}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-5">
        <div>
          <p className="text-xs text-muted-foreground">Estimated startup capital</p>
          <p className="font-heading text-lg font-semibold text-foreground">$18,500</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Gross margin</p>
          <p className="font-heading text-lg font-semibold text-foreground">54%</p>
        </div>
      </div>
    </div>
  );
}
