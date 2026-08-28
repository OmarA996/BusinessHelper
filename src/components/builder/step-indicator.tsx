import Link from "next/link";
import { Check, Circle, Dot } from "lucide-react";
import { cn } from "@/lib/utils";
import { BUILDER_NAV_SECTIONS } from "@/lib/data/builder-sections";

export type SectionCompletion = "complete" | "in_progress" | "not_started" | "planned";

export function StepIndicator({
  businessId,
  activeSectionId,
  completion,
}: {
  businessId: string;
  activeSectionId?: string;
  /** Only "built" sections need an entry here; "planned" ones render automatically. */
  completion: Partial<Record<string, SectionCompletion>>;
}) {
  return (
    <nav aria-label="Business Builder sections" className="space-y-1">
      {BUILDER_NAV_SECTIONS.map((section) => {
        const state: SectionCompletion =
          section.status === "planned" ? "planned" : (completion[section.id] ?? "not_started");
        const isActive = section.id === activeSectionId;
        const href =
          section.status === "planned"
            ? `/businesses/${businessId}/${section.id}`
            : `/businesses/${businessId}/${section.id}`;

        return (
          <Link
            key={section.id}
            href={href}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
              isActive
                ? "bg-accent text-accent-foreground font-medium"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <StateIcon state={state} />
            <span className="flex-1">{section.label}</span>
            {state === "planned" ? (
              <span className="text-[10px] uppercase tracking-wide text-muted-foreground/70">
                Soon
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

function StateIcon({ state }: { state: SectionCompletion }) {
  if (state === "complete") {
    return (
      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
        <Check className="h-3 w-3" strokeWidth={3} />
      </span>
    );
  }
  if (state === "in_progress") {
    return <Dot className="h-4 w-4 shrink-0 text-warning" strokeWidth={4} />;
  }
  return <Circle className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />;
}
