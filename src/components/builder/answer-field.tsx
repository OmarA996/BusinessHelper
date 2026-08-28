"use client";

import { useState, useTransition } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { saveAnswer } from "@/lib/actions/business-answers";
import { cn } from "@/lib/utils";

export function AnswerField({
  businessId,
  section,
  fieldKey,
  defaultValue,
  type = "textarea",
  placeholder,
}: {
  businessId: string;
  section: string;
  fieldKey: string;
  defaultValue: string;
  type?: "text" | "textarea";
  placeholder?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [status, setStatus] = useState<"idle" | "saved">("idle");
  const [isPending, startTransition] = useTransition();
  const lastSaved = useState({ current: defaultValue })[0];

  function handleBlur() {
    if (value === lastSaved.current) return;
    startTransition(async () => {
      const result = await saveAnswer({ businessId, section, fieldKey, value });
      if (result.ok) {
        lastSaved.current = value;
        setStatus("saved");
        setTimeout(() => setStatus("idle"), 1500);
      }
    });
  }

  const Field = type === "text" ? Input : Textarea;

  return (
    <div>
      <Field
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleBlur}
        rows={type === "textarea" ? 3 : undefined}
      />
      <p
        className={cn(
          "mt-1.5 h-4 text-xs text-success transition-opacity",
          status === "saved" && !isPending ? "opacity-100" : "opacity-0",
        )}
      >
        Saved
      </p>
    </div>
  );
}
