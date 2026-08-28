"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { saveAssumption, deleteAssumption } from "@/lib/actions/business-answers";
import {
  CONFIDENCE_LABELS,
  CONFIDENCE_OPTIONS,
  EVIDENCE_STATUS_LABELS,
  EVIDENCE_STATUS_OPTIONS,
} from "@/lib/data/evidence";
import { EvidenceBadge, ConfidenceBadge } from "@/components/builder/evidence-badge";
import type { Tables, ConfidenceLevel, EvidenceStatus } from "@/types/database";

type Assumption = Tables<"business_assumptions">;

export function AssumptionTracker({
  businessId,
  section,
  routeId,
  assumptions,
}: {
  businessId: string;
  section: string;
  routeId: string;
  assumptions: Assumption[];
}) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [evidenceStatus, setEvidenceStatus] = useState<EvidenceStatus>("assumption");
  const [confidence, setConfidence] = useState<ConfidenceLevel>("low");
  const [validationMethod, setValidationMethod] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleAdd() {
    if (!label.trim() || !value.trim()) return;
    startTransition(async () => {
      await saveAssumption({
        businessId,
        section,
        label,
        value,
        evidenceStatus,
        confidence,
        validationMethod,
      });
      setLabel("");
      setValue("");
      setEvidenceStatus("assumption");
      setConfidence("low");
      setValidationMethod("");
      setOpen(false);
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteAssumption(businessId, id, routeId);
      router.refresh();
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-foreground">Assumptions Center</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Track the specific claims you&apos;re making here, and how confident you really are
            in each one — an assumption is fine, as long as you know it&apos;s one.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setOpen((v) => !v)}>
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </div>

      {open ? (
        <div className="mt-4 space-y-3 rounded-lg border border-border bg-muted/30 p-4">
          <Input
            placeholder="Label — e.g. Average order value"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <Input
            placeholder="Claim — e.g. $45"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select value={evidenceStatus} onValueChange={(v) => setEvidenceStatus(v as EvidenceStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EVIDENCE_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {EVIDENCE_STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={confidence} onValueChange={(v) => setConfidence(v as ConfidenceLevel)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONFIDENCE_OPTIONS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {CONFIDENCE_LABELS[level]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Textarea
            placeholder="How could you validate this? (optional)"
            rows={2}
            value={validationMethod}
            onChange={(e) => setValidationMethod(e.target.value)}
          />
          <Button size="sm" onClick={handleAdd} disabled={isPending}>
            Save assumption
          </Button>
        </div>
      ) : null}

      {assumptions.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No assumptions tracked yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {assumptions.map((assumption) => (
            <li
              key={assumption.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {assumption.label}: <span className="font-normal">{assumption.value}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <EvidenceBadge status={assumption.evidence_status} />
                  <ConfidenceBadge level={assumption.confidence} />
                </div>
                {assumption.validation_method ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Validate by: {assumption.validation_method}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(assumption.id)}
                className="shrink-0 text-muted-foreground hover:text-destructive"
                aria-label="Remove assumption"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
