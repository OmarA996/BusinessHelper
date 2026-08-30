"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  addCompetitor,
  updateCompetitor,
  updateCompetitorPrice,
  deleteCompetitor,
} from "@/lib/actions/competitors";
import { formatCurrency, centsToUnits, unitsToCents } from "@/lib/format";
import type { Tables } from "@/types/database";

type Competitor = Tables<"business_competitors">;

export function CompetitorEditor({
  businessId,
  currency,
  initialCompetitors,
}: {
  businessId: string;
  currency: string;
  initialCompetitors: Competitor[];
}) {
  const [competitors, setCompetitors] = useState(initialCompetitors);
  const [, startTransition] = useTransition();

  function patch(id: string, fields: Partial<Competitor>) {
    setCompetitors((prev) => prev.map((c) => (c.id === id ? { ...c, ...fields } : c)));
  }

  function handleAdd() {
    startTransition(async () => {
      const result = await addCompetitor(businessId);
      if (result.ok) {
        setCompetitors((prev) => [
          ...prev,
          {
            id: result.id,
            business_id: businessId,
            name: "",
            category: null,
            price_cents: null,
            target_customer: null,
            strengths: null,
            weaknesses: null,
            positioning: null,
            channels: null,
            notes: null,
            source_url: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]);
      }
    });
  }

  function handleTextBlur(
    id: string,
    field: "name" | "category" | "target_customer" | "strengths" | "weaknesses" | "positioning" | "source_url",
    value: string,
  ) {
    startTransition(() => {
      updateCompetitor(businessId, id, field, value);
    });
  }

  function handlePriceBlur(id: string, units: string) {
    const cents = units === "" ? null : unitsToCents(parseFloat(units) || 0);
    patch(id, { price_cents: cents });
    startTransition(() => {
      updateCompetitorPrice(businessId, id, cents);
    });
  }

  function handleDelete(id: string) {
    setCompetitors((prev) => prev.filter((c) => c.id !== id));
    startTransition(() => {
      deleteCompetitor(businessId, id);
    });
  }

  return (
    <div className="space-y-4">
      {competitors.map((competitor) => (
        <div key={competitor.id} className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="grid flex-1 grid-cols-2 gap-3">
              <div>
                <Label>Competitor name</Label>
                <Input
                  className="mt-1"
                  defaultValue={competitor.name}
                  onBlur={(e) => handleTextBlur(competitor.id, "name", e.target.value)}
                />
              </div>
              <div>
                <Label>Category</Label>
                <Input
                  className="mt-1"
                  placeholder="e.g. Direct competitor"
                  defaultValue={competitor.category ?? ""}
                  onBlur={(e) => handleTextBlur(competitor.id, "category", e.target.value)}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(competitor.id)}
              className="mt-6 shrink-0 text-muted-foreground hover:text-destructive"
              aria-label="Remove competitor"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <Label>
                Price <span className="text-muted-foreground">({currency})</span>
              </Label>
              <Input
                className="mt-1"
                type="number"
                min={0}
                defaultValue={competitor.price_cents ? centsToUnits(competitor.price_cents) : ""}
                onBlur={(e) => handlePriceBlur(competitor.id, e.target.value)}
              />
            </div>
            <div>
              <Label>Target customer</Label>
              <Input
                className="mt-1"
                defaultValue={competitor.target_customer ?? ""}
                onBlur={(e) => handleTextBlur(competitor.id, "target_customer", e.target.value)}
              />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <Label>Strengths</Label>
              <Textarea
                className="mt-1"
                rows={2}
                defaultValue={competitor.strengths ?? ""}
                onBlur={(e) => handleTextBlur(competitor.id, "strengths", e.target.value)}
              />
            </div>
            <div>
              <Label>Weaknesses</Label>
              <Textarea
                className="mt-1"
                rows={2}
                defaultValue={competitor.weaknesses ?? ""}
                onBlur={(e) => handleTextBlur(competitor.id, "weaknesses", e.target.value)}
              />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <Label>Positioning</Label>
              <Input
                className="mt-1"
                placeholder="How they present themselves"
                defaultValue={competitor.positioning ?? ""}
                onBlur={(e) => handleTextBlur(competitor.id, "positioning", e.target.value)}
              />
            </div>
            <div>
              <Label>Source</Label>
              <Input
                className="mt-1"
                placeholder="Where this info came from"
                defaultValue={competitor.source_url ?? ""}
                onBlur={(e) => handleTextBlur(competitor.id, "source_url", e.target.value)}
              />
            </div>
          </div>

          {competitor.price_cents ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Priced at {formatCurrency(competitor.price_cents, currency)}
            </p>
          ) : null}
        </div>
      ))}

      <Button type="button" variant="outline" onClick={handleAdd}>
        <Plus className="h-3.5 w-3.5" />
        Add competitor
      </Button>
    </div>
  );
}
