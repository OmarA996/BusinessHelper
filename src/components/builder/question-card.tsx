import { cn } from "@/lib/utils";

/**
 * One question per card, per spec §56/§57 — never a 40-field form. Each
 * card asks a plain-language question, says why it matters, and gives an
 * example, so the user never has to guess what belongs in a business plan.
 */
export function QuestionCard({
  question,
  whyItMatters,
  example,
  children,
  className,
}: {
  question: string;
  whyItMatters?: string;
  example?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-5", className)}>
      <p className="font-medium text-foreground">{question}</p>
      {whyItMatters ? <p className="mt-1 text-sm text-muted-foreground">{whyItMatters}</p> : null}
      <div className="mt-4">{children}</div>
      {example ? (
        <p className="mt-2 text-xs text-muted-foreground">
          <span className="font-medium">Example: </span>
          {example}
        </p>
      ) : null}
    </div>
  );
}
