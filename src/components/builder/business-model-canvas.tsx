import { cn } from "@/lib/utils";

const BLOCKS: {
  key: string;
  label: string;
  className: string;
}[] = [
  { key: "key_partners", label: "Key Partners", className: "col-start-1 row-start-1 row-span-2" },
  { key: "key_activities", label: "Key Activities", className: "col-start-2 row-start-1" },
  { key: "key_resources", label: "Key Resources", className: "col-start-2 row-start-2" },
  {
    key: "value_proposition",
    label: "Value Proposition",
    className: "col-start-3 row-start-1 row-span-2 bg-accent/40",
  },
  { key: "customer_relationships", label: "Customer Relationships", className: "col-start-4 row-start-1" },
  { key: "channels", label: "Channels", className: "col-start-4 row-start-2" },
  { key: "customer_segments", label: "Customer Segments", className: "col-start-5 row-start-1 row-span-2" },
  { key: "cost_structure", label: "Cost Structure", className: "col-start-1 col-span-2 row-start-3" },
  { key: "revenue_streams", label: "Revenue Streams", className: "col-start-3 col-span-3 row-start-3" },
];

export function BusinessModelCanvas({ answers }: { answers: Record<string, string> }) {
  return (
    <div className="grid grid-cols-5 grid-rows-3 gap-2 overflow-x-auto">
      {BLOCKS.map((block) => (
        <div
          key={block.key}
          className={cn(
            "min-w-[140px] rounded-lg border border-border bg-card p-3",
            block.className,
          )}
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {block.label}
          </p>
          <p className="mt-1.5 whitespace-pre-wrap text-sm text-foreground">
            {answers[block.key] || <span className="text-muted-foreground">Not filled in yet</span>}
          </p>
        </div>
      ))}
    </div>
  );
}
