import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { getAllArticles, getArticleBySlug } from "@/lib/data/academy";
import { getTemplateBySlug } from "@/lib/data/templates";
import { TemplateCard } from "@/components/marketing/template-card";
import { builderSectionToRouteId } from "@/lib/data/builder-sections";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function generateStaticParams() {
  return getAllArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};
  return { title: article.title, description: article.excerpt };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const relatedTemplates = article.relatedTemplates
    .map((templateSlug) => getTemplateBySlug(templateSlug))
    .filter((t): t is NonNullable<typeof t> => !!t);

  return (
    <Container className="py-16">
      <div className="mx-auto max-w-2xl">
        <Badge variant="secondary" className="font-normal">
          {article.category}
        </Badge>
        <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
          {article.title}
        </h1>
        <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
          <span>{article.author}</span>
          <span>&middot;</span>
          <span>Updated {article.updatedAt}</span>
          <span>&middot;</span>
          <span>{article.readingMinutes} min read</span>
        </div>

        <div className="prose prose-neutral dark:prose-invert mt-8 max-w-none prose-headings:font-heading prose-a:text-primary">
          <MDXRemote source={article.content} />
        </div>

        {article.relatedBuilderSection ? (
          <div className="mt-10 rounded-xl border border-border bg-muted/30 p-5">
            <p className="text-sm font-medium text-foreground">Put this into practice</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Continue in the Business Builder&apos;s{" "}
              {builderSectionToRouteId(article.relatedBuilderSection)} module.
            </p>
            <Button asChild className="mt-3" size="sm">
              <Link href="/builder/new">
                Open the Builder
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        ) : null}

        {relatedTemplates.length > 0 ? (
          <div className="mt-10">
            <p className="mb-4 text-sm font-medium text-foreground">Related template</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedTemplates.map((template) => (
                <TemplateCard key={template.slug} template={template} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </Container>
  );
}
