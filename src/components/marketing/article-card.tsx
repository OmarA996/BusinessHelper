import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ArticleSummary } from "@/lib/data/academy";
import { Badge } from "@/components/ui/badge";

export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <Link
      href={`/academy/${article.slug}`}
      className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge variant="secondary" className="font-normal">
          {article.category}
        </Badge>
        <span className="text-xs text-muted-foreground">{article.readingMinutes} min read</span>
      </div>
      <h3 className="font-heading font-semibold text-foreground">{article.title}</h3>
      <p className="line-clamp-3 text-sm text-muted-foreground">{article.excerpt}</p>
      <span className="mt-auto flex items-center gap-1 text-sm font-medium text-primary">
        Read article
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
