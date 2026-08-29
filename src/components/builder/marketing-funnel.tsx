import { ChevronRight } from "lucide-react";
import { FUNNEL_STAGES } from "@/lib/data/marketing";

export function MarketingFunnel() {
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card p-4">
      {FUNNEL_STAGES.map((stage, index) => (
        <div key={stage} className="flex items-center gap-1.5">
          <span className="rounded-full bg-muted px-3 py-1.5 text-sm font-medium text-foreground">
            {stage}
          </span>
          {index < FUNNEL_STAGES.length - 1 ? (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          ) : null}
        </div>
      ))}
    </div>
  );
}
