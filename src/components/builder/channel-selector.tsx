"use client";

import { useState, useTransition } from "react";
import { saveAnswer } from "@/lib/actions/business-answers";
import { ACQUISITION_CHANNELS } from "@/lib/data/marketing";
import { cn } from "@/lib/utils";

export function ChannelSelector({
  businessId,
  defaultValue,
}: {
  businessId: string;
  defaultValue: string;
}) {
  const [selected, setSelected] = useState<string[]>(
    defaultValue ? defaultValue.split(",").map((c) => c.trim()).filter(Boolean) : [],
  );
  const [, startTransition] = useTransition();

  function toggle(channel: string) {
    const next = selected.includes(channel)
      ? selected.filter((c) => c !== channel)
      : [...selected, channel];
    setSelected(next);
    startTransition(() => {
      saveAnswer({ businessId, section: "marketing", fieldKey: "channels", value: next.join(", ") });
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {ACQUISITION_CHANNELS.map((channel) => {
        const isActive = selected.includes(channel);
        return (
          <button
            key={channel}
            type="button"
            onClick={() => toggle(channel)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            {channel}
          </button>
        );
      })}
    </div>
  );
}
