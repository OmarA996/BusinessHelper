import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export function BuilderShell({
  businessId,
  businessName,
  readinessScore,
  sidebar,
  children,
}: {
  businessId: string;
  businessName: string;
  readinessScore: number;
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8 lg:flex-row lg:gap-10">
      <aside className="lg:w-64 lg:shrink-0">
        <div className="lg:sticky lg:top-20 space-y-6">
          <div>
            <Link
              href={`/businesses/${businessId}`}
              className="mb-3 flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Overview
            </Link>
            <p className="truncate text-sm font-semibold">{businessName || "Untitled business"}</p>
            <div className="mt-2 flex items-center gap-2">
              <Progress value={readinessScore} className="h-1.5" />
              <span className="shrink-0 text-xs text-muted-foreground">{readinessScore}%</span>
            </div>
          </div>
          {sidebar}
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
