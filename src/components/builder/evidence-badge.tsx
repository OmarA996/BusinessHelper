import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  CONFIDENCE_LABELS,
  EVIDENCE_STATUS_LABELS,
  VALIDATION_STATUS_LABELS,
  isSoftEvidence,
} from "@/lib/data/evidence";
import type { ConfidenceLevel, EvidenceStatus, ValidationStatus } from "@/types/database";

/**
 * Surfaces the difference between "I think people want this" and "27
 * customers said they'd pay for this" wherever an assumption is shown —
 * this distinction is core to the product's honesty (spec §16/§30).
 */
export function EvidenceBadge({ status, className }: { status: EvidenceStatus; className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        isSoftEvidence(status)
          ? "border-warning/30 bg-warning/10 text-warning"
          : "border-success/30 bg-success/10 text-success",
        className,
      )}
    >
      {EVIDENCE_STATUS_LABELS[status]}
    </Badge>
  );
}

export function ConfidenceBadge({ level, className }: { level: ConfidenceLevel; className?: string }) {
  const toneClasses: Record<ConfidenceLevel, string> = {
    low: "border-destructive/30 bg-destructive/5 text-destructive",
    medium: "border-warning/30 bg-warning/10 text-warning",
    high: "border-success/30 bg-success/10 text-success",
  };

  return (
    <Badge variant="outline" className={cn(toneClasses[level], className)}>
      {CONFIDENCE_LABELS[level]}
    </Badge>
  );
}

export function ValidationStatusBadge({
  status,
  className,
}: {
  status: ValidationStatus;
  className?: string;
}) {
  const toneClasses: Record<ValidationStatus, string> = {
    unvalidated: "border-border bg-muted text-muted-foreground",
    in_progress: "border-accent bg-accent text-accent-foreground",
    validated: "border-success/30 bg-success/10 text-success",
    invalidated: "border-destructive/30 bg-destructive/5 text-destructive",
  };

  return (
    <Badge variant="outline" className={cn(toneClasses[status], className)}>
      {VALIDATION_STATUS_LABELS[status]}
    </Badge>
  );
}
