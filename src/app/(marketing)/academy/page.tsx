import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { ArticleCard } from "@/components/marketing/article-card";
import { ACADEMY_CATEGORIES, getAllArticles } from "@/lib/data/academy";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Business Academy",
  description: "Practical, example-driven guides for starting and running a business.",
};

export default async function AcademyPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const articles = getAllArticles();
  const filtered = category ? articles.filter((a) => a.category === category) : articles;

  return (
    <Container className="py-16">
      <div className="max-w-2xl">
        <h1 className="font-heading text-3xl font-semibold text-foreground sm:text-4xl">
          Business Academy
        </h1>
        <p className="mt-3 text-muted-foreground">
          Every article includes a worked example and links to the calculator or template it&apos;s
          talking about — nothing you can&apos;t put to use immediately.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <FilterChip href="/academy" active={!category}>
          All
        </FilterChip>
        {ACADEMY_CATEGORIES.map((cat) => (
          <FilterChip key={cat} href={`/academy?category=${encodeURIComponent(cat)}`} active={category === cat}>
            {cat}
          </FilterChip>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((article) => (
          <ArticleCard key={article.slug} article={article} />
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
