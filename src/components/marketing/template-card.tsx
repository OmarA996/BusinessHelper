import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Template } from "@/lib/data/templates";
import { Badge } from "@/components/ui/badge";

export function TemplateCard({ template }: { template: Template }) {
  return (
    <Link
      href={`/templates/${template.slug}`}
      className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge variant="secondary" className="font-normal">
          {template.category}
        </Badge>
        <span className="text-xs text-muted-foreground">{template.format}</span>
      </div>
      <h3 className="font-heading font-semibold text-foreground">{template.title}</h3>
      <p className="text-sm text-muted-foreground">{template.description}</p>
      <span className="mt-auto flex items-center gap-1 text-sm font-medium text-primary">
        View template
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
