"use client";

import { useActionState } from "react";
import { createBusiness, type CreateBusinessState } from "@/lib/actions/business";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BUSINESS_TYPE_LABELS,
  BUSINESS_TYPE_OPTIONS,
  BUSINESS_STAGE_LABELS,
  BUSINESS_STAGE_OPTIONS,
  BUSINESS_GOAL_LABELS,
  BUSINESS_GOAL_OPTIONS,
  CURRENCY_OPTIONS,
} from "@/lib/data/business-types";

const initialState: CreateBusinessState = {};

export function CreateBusinessForm() {
  const [state, formAction, pending] = useActionState(createBusiness, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="name">Business name (optional)</Label>
        <Input id="name" name="name" placeholder="You can decide this later" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="businessType">What kind of business is this?</Label>
        <Select name="businessType" defaultValue="other">
          <SelectTrigger id="businessType" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {BUSINESS_TYPE_OPTIONS.map((type) => (
              <SelectItem key={type} value={type}>
                {BUSINESS_TYPE_LABELS[type]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="stage">Where are you right now?</Label>
        <Select name="stage" defaultValue="idea">
          <SelectTrigger id="stage" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {BUSINESS_STAGE_OPTIONS.map((stage) => (
              <SelectItem key={stage} value={stage}>
                {BUSINESS_STAGE_LABELS[stage]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="goal">What&apos;s the goal? (optional)</Label>
        <Select name="goal">
          <SelectTrigger id="goal" className="w-full">
            <SelectValue placeholder="Choose one" />
          </SelectTrigger>
          <SelectContent>
            {BUSINESS_GOAL_OPTIONS.map((goal) => (
              <SelectItem key={goal} value={goal}>
                {BUSINESS_GOAL_LABELS[goal]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="country">Country (optional)</Label>
          <Input id="country" name="country" placeholder="e.g. United States" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="city">City (optional)</Label>
          <Input id="city" name="city" placeholder="e.g. Austin" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="currency">Currency</Label>
          <Select name="currency" defaultValue="USD">
            <SelectTrigger id="currency" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCY_OPTIONS.map((currency) => (
                <SelectItem key={currency} value={currency}>
                  {currency}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="budget">Budget available (optional)</Label>
          <Input id="budget" name="budget" type="number" min={0} placeholder="0" />
        </div>
      </div>

      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Creating your workspace…" : "Create business"}
      </Button>
    </form>
  );
}
