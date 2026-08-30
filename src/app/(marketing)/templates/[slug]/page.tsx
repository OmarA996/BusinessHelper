import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getTemplateBySlug, TEMPLATES } from "@/lib/data/templates";

export function generateStaticParams() {
  return TEMPLATES.map((template) => ({ slug: template.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) return {};
  return { title: template.title, description: template.description };
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) notFound();

  return (
    <Container className="py-16">
      <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
        <div>
          <Badge variant="secondary" className="font-normal">
            {template.category}
          </Badge>
          <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground">
            {template.title}
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">{template.description}</p>

          <div className="mt-10 space-y-8">
            {template.sections.map((section) => (
              <div key={section.heading}>
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  {section.heading}
                </h2>
                <ul className="mt-3 space-y-2">
                  {section.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <aside className="h-fit space-y-6 rounded-2xl border border-border bg-card p-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Perfect for
            </p>
            <ul className="mt-2 space-y-1.5">
              {template.bestFor.map((item) => (
                <li key={item} className="text-sm text-foreground">
                  ✓ {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Format</span>
            <span className="font-medium text-foreground">{template.format}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Difficulty</span>
            <span className="font-medium text-foreground">{template.difficulty}</span>
          </div>

          {template.builderSection ? (
            <Button asChild className="w-full">
              <Link href="/builder/new">
                Use in Business Builder
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <p className="text-xs text-muted-foreground">
              This template isn&apos;t connected to a Builder module yet — use the guidance above
              directly.
            </p>
          )}
        </aside>
      </div>
    </Container>
  );
}
