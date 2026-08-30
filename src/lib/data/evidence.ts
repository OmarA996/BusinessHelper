import type {
  ConfidenceLevel,
  EvidenceStatus,
  ValidationStatus,
} from "@/types/database";

export const EVIDENCE_STATUS_LABELS: Record<EvidenceStatus, string> = {
  assumption: "Assumption",
  personal_observation: "Personal observation",
  customer_interview: "Customer interview",
  survey: "Survey",
  market_research: "Market research",
  existing_sales_data: "Existing sales data",
  external_source: "External source",
};

export const EVIDENCE_STATUS_OPTIONS: EvidenceStatus[] = [
  "assumption",
  "personal_observation",
  "customer_interview",
  "survey",
  "market_research",
  "existing_sales_data",
  "external_source",
];

export const CONFIDENCE_LABELS: Record<ConfidenceLevel, string> = {
  low: "Low confidence",
  medium: "Medium confidence",
  high: "High confidence",
};

export const CONFIDENCE_OPTIONS: ConfidenceLevel[] = ["low", "medium", "high"];

export const VALIDATION_STATUS_LABELS: Record<ValidationStatus, string> = {
  unvalidated: "Unvalidated",
  in_progress: "Validating",
  validated: "Validated",
  invalidated: "Invalidated",
};

export const VALIDATION_STATUS_OPTIONS: ValidationStatus[] = [
  "unvalidated",
  "in_progress",
  "validated",
  "invalidated",
];

/** Whether a piece of evidence is closer to "I think" than "I know" (spec §16). */
export function isSoftEvidence(status: EvidenceStatus): boolean {
  return status === "assumption" || status === "personal_observation";
}
