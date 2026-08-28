import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { TemplateCard } from "@/components/marketing/template-card";
import { TEMPLATE_CATEGORIES, TEMPLATES } from "@/lib/data/templates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Templates",
  description: "Practical, professionally designed templates for planning, finance, marketing, and operations.",
};

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const filtered = category ? TEMPLATES.filter((t) => t.category === category) : TEMPLATES;

  return (
    <Container className="py-16">
      <div className="max-w-2xl">
        <h1 className="font-heading text-3xl font-semibold text-foreground sm:text-4xl">
          Templates
        </h1>
        <p className="mt-3 text-muted-foreground">
          A small, carefully built set of templates — every one connects back to the Builder
          where it&apos;s relevant. More are on the way.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <FilterChip href="/templates" active={!category}>
          All
        </FilterChip>
        {TEMPLATE_CATEGORIES.map((cat) => (
          <FilterChip key={cat} href={`/templates?category=${encodeURIComponent(cat)}`} active={category === cat}>
            {cat}
          </FilterChip>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((template) => (
          <TemplateCard key={template.slug} template={template} />
        ))}
      </div>
    </Container>
  );
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
