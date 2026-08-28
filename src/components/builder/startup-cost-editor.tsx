"use client";

import { useMemo, useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  addExpense,
  updateExpense,
  deleteExpense,
  updateContingencyPercent,
} from "@/lib/actions/financials";
import { calculateStartupCapital } from "@/lib/finance/calculations";
import { formatCurrency, unitsToCents, centsToUnits } from "@/lib/format";
import type { ExpenseCategory } from "@/types/database";
import type { Tables } from "@/types/database";

type Expense = Tables<"business_expenses">;

const CATEGORY_META: Record<ExpenseCategory, { label: string; hint: string; presets: string[] }> = {
  one_time: {
    label: "One-time costs",
    hint: "Equipment, branding, website, legal setup, initial inventory, deposits, furniture, technology.",
    presets: ["Business registration & licenses", "Website & domain", "Equipment", "Initial inventory", "Branding & logo", "Legal & professional fees"],
  },
  pre_launch: {
    label: "Pre-launch costs",
    hint: "Product development, testing, samples, photography, pre-launch marketing.",
    presets: ["Product samples", "Photography", "Pre-launch marketing"],
  },
  working_capital: {
    label: "Working capital",
    hint: "1-3 months of rent, payroll, inventory, utilities, and software before revenue is steady.",
    presets: ["Rent / workspace", "Payroll", "Software subscriptions", "Marketing", "Insurance", "Utilities"],
  },
};

const CATEGORIES: ExpenseCategory[] = ["one_time", "pre_launch", "working_capital"];

let tempIdCounter = 0;

/** Optimistic placeholder row for an expense not yet persisted — id/timestamps
 * are swapped for real ones once the server action resolves. Kept outside the
 * component so calling it isn't treated as an impure render-time call. */
function createOptimisticExpense(
  businessId: string,
  category: ExpenseCategory,
  name: string,
): Expense {
  const now = new Date().toISOString();
  return {
    id: `temp-${++tempIdCounter}`,
    business_id: businessId,
    category,
    name,
    amount_cents: 0,
    created_at: now,
    updated_at: now,
  };
}

export function StartupCostEditor({
  businessId,
  currency,
  initialExpenses,
  initialContingencyPercent,
}: {
  businessId: string;
  currency: string;
  initialExpenses: Expense[];
  initialContingencyPercent: number;
}) {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [contingency, setContingency] = useState(initialContingencyPercent);
  const [, startTransition] = useTransition();

  const totals = useMemo(() => {
    const byCategory = (category: ExpenseCategory) =>
      expenses.filter((e) => e.category === category).reduce((sum, e) => sum + e.amount_cents, 0);

    return calculateStartupCapital({
      oneTimeCents: byCategory("one_time"),
      preLaunchCents: byCategory("pre_launch"),
      workingCapitalCents: byCategory("working_capital"),
      contingencyPercent: contingency,
    });
  }, [expenses, contingency]);

  function handleAdd(category: ExpenseCategory, name: string) {
    const optimistic = createOptimisticExpense(businessId, category, name);
    const tempId = optimistic.id;
    setExpenses((prev) => [...prev, optimistic]);

    startTransition(async () => {
      const result = await addExpense({ businessId, category, name, amountCents: 0 });
      if (result.ok) {
        setExpenses((prev) => prev.map((e) => (e.id === tempId ? { ...e, id: result.id } : e)));
      }
    });
  }

  function handleUpdate(id: string, fields: { name?: string; amountUnits?: number }) {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              ...(fields.name !== undefined ? { name: fields.name } : {}),
              ...(fields.amountUnits !== undefined
                ? { amount_cents: unitsToCents(fields.amountUnits) }
                : {}),
            }
          : e,
      ),
    );
    if (id.startsWith("temp-")) return;
    startTransition(() => {
      updateExpense(businessId, id, {
        ...(fields.name !== undefined ? { name: fields.name } : {}),
        ...(fields.amountUnits !== undefined
          ? { amountCents: unitsToCents(fields.amountUnits) }
          : {}),
      });
    });
  }

  function handleDelete(id: string) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    if (id.startsWith("temp-")) return;
    startTransition(() => {
      deleteExpense(businessId, id);
    });
  }

  function handleContingencyChange(value: number) {
    setContingency(value);
    startTransition(() => {
      updateContingencyPercent(businessId, value);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        {CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category];
          const items = expenses.filter((e) => e.category === category);
          return (
            <div key={category} className="rounded-xl border border-border bg-card p-5">
              <p className="font-medium text-foreground">{meta.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{meta.hint}</p>

              <div className="mt-3 flex flex-wrap gap-2">
                {meta.presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAdd(category, preset)}
                    className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  >
                    + {preset}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="grid grid-cols-[1fr_120px_28px] items-center gap-2">
                    <Input
                      value={item.name}
                      onChange={(e) => handleUpdate(item.id, { name: e.target.value })}
                    />
                    <Input
                      type="number"
                      min={0}
                      value={centsToUnits(item.amount_cents) || ""}
                      placeholder="0"
                      onChange={(e) =>
                        handleUpdate(item.id, { amountUnits: parseFloat(e.target.value) || 0 })
                      }
                    />
                    <button
                      type="button"
                      aria-label="Remove"
                      onClick={() => handleDelete(item.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => handleAdd(category, "")}
              >
                <Plus className="h-3.5 w-3.5" />
                Add expense
              </Button>
            </div>
          );
        })}
      </div>

      <div className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-24">
        <p className="font-medium text-foreground">Total startup capital</p>
        <p className="mt-1 font-heading text-3xl font-semibold text-primary">
          {formatCurrency(totals.totalCents, currency)}
        </p>

        <div className="mt-5 space-y-2 text-sm">
          <Row label="One-time costs" value={formatCurrency(totals.oneTimeCents, currency)} />
          <Row label="Pre-launch costs" value={formatCurrency(totals.preLaunchCents, currency)} />
          <Row label="Working capital" value={formatCurrency(totals.workingCapitalCents, currency)} />
          <Row label="Subtotal" value={formatCurrency(totals.subtotalCents, currency)} />
        </div>

        <div className="mt-4 border-t border-border pt-4">
          <label className="text-sm font-medium text-foreground" htmlFor="contingency">
            Contingency percent
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <Input
              id="contingency"
              type="number"
              min={0}
              max={100}
              value={contingency}
              onChange={(e) => handleContingencyChange(parseFloat(e.target.value) || 0)}
              className="w-24"
            />
            <span className="text-sm text-muted-foreground">
              = {formatCurrency(totals.contingencyCents, currency)}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Most founders use 10-20% for the costs they haven&apos;t thought of yet.
          </p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
