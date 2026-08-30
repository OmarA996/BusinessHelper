import type { Business } from "@/lib/data/business";
import type { Tables } from "@/types/database";
import {
  calculateStartupCapital,
  calculateContributionMarginPerUnit,
  calculateContributionMarginPercent,
  calculateBreakEvenUnits,
  calculateBreakEvenRevenue,
} from "@/lib/finance/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";
import { BUSINESS_TYPE_LABELS, BUSINESS_STAGE_LABELS } from "@/lib/data/business-types";
import { EVIDENCE_STATUS_LABELS, CONFIDENCE_LABELS } from "@/lib/data/evidence";
import { BUSINESS_MODEL_FIELDS } from "@/lib/data/module-fields";
import { TASK_PHASE_LABELS, TASK_PHASE_ORDER } from "@/lib/data/task-presets";

type Assumption = Tables<"business_assumptions">;
type Expense = Tables<"business_expenses">;
type Competitor = Tables<"business_competitors">;
type Task = Tables<"business_tasks">;
type RevenueAssumptions = Tables<"business_revenue_assumptions"> | null;

export interface BlueprintSection {
  heading: string;
  paragraphs: string[];
}

export interface Blueprint {
  title: string;
  sections: BlueprintSection[];
  nextActions: string[];
  markdown: string;
}

function sumByCategory(expenses: Expense[], category: string): number {
  return expenses
    .filter((e) => e.category === category)
    .reduce((sum, e) => sum + e.amount_cents, 0);
}

export function buildBlueprint({
  business,
  ideaAnswers,
  customerAnswers,
  valuePropAnswers,
  marketAnswers,
  competitors,
  businessModelAnswers,
  marketingAnswers,
  assumptions,
  expenses,
  revenue,
  tasks,
}: {
  business: Business;
  ideaAnswers: Record<string, string>;
  customerAnswers: Record<string, string>;
  valuePropAnswers: Record<string, string>;
  marketAnswers: Record<string, string>;
  competitors: Competitor[];
  businessModelAnswers: Record<string, string>;
  marketingAnswers: Record<string, string>;
  assumptions: Assumption[];
  expenses: Expense[];
  revenue: RevenueAssumptions;
  tasks: Task[];
}): Blueprint {
  const sections: BlueprintSection[] = [];

  if (ideaAnswers.description) {
    sections.push({ heading: "Executive Summary", paragraphs: [ideaAnswers.description] });
  }

  const conceptParagraphs = [
    `${BUSINESS_TYPE_LABELS[business.business_type]} business, currently ${BUSINESS_STAGE_LABELS[business.stage].toLowerCase()}.`,
  ];
  if (business.country) conceptParagraphs.push(`Based in ${[business.city, business.country].filter(Boolean).join(", ")}.`);
  sections.push({ heading: "Business Concept", paragraphs: conceptParagraphs });

  if (ideaAnswers.problem) sections.push({ heading: "Problem", paragraphs: [ideaAnswers.problem] });
  if (ideaAnswers.solution) sections.push({ heading: "Solution", paragraphs: [ideaAnswers.solution] });
  if (ideaAnswers.product_service) {
    sections.push({ heading: "Product / Service", paragraphs: [ideaAnswers.product_service] });
  }

  const customerParagraphs = [
    customerAnswers.primary_customer,
    customerAnswers.current_alternative
      ? `Today, without you, they: ${customerAnswers.current_alternative}`
      : "",
    customerAnswers.problem_frequency,
    customerAnswers.customer_job ? `Underlying job to be done: ${customerAnswers.customer_job}` : "",
  ].filter(Boolean);
  if (customerParagraphs.length > 0) {
    sections.push({ heading: "Target Customer", paragraphs: customerParagraphs });
  }

  if (valuePropAnswers.statement) {
    sections.push({ heading: "Value Proposition", paragraphs: [valuePropAnswers.statement] });
  }

  const marketParagraphs = [
    marketAnswers.industry,
    marketAnswers.geography ? `Geography: ${marketAnswers.geography}` : "",
    marketAnswers.trends ? `Trends: ${marketAnswers.trends}` : "",
    marketAnswers.market_opportunity ? `Opportunity: ${marketAnswers.market_opportunity}` : "",
  ].filter(Boolean);
  if (marketParagraphs.length > 0) {
    sections.push({ heading: "Market", paragraphs: marketParagraphs });
  }

  if (competitors.length > 0) {
    sections.push({
      heading: "Competition",
      paragraphs: competitors
        .filter((c) => c.name)
        .map((c) => {
          const parts = [c.name];
          if (c.price_cents) parts.push(`priced at ${formatCurrency(c.price_cents, business.currency)}`);
          if (c.positioning) parts.push(`positioned as "${c.positioning}"`);
          if (c.strengths) parts.push(`strong on: ${c.strengths}`);
          if (c.weaknesses) parts.push(`weak on: ${c.weaknesses}`);
          return parts.join(" — ");
        }),
    });
  }

  const businessModelParagraphs = BUSINESS_MODEL_FIELDS.filter((f) => businessModelAnswers[f.key])
    .map((f) => `${f.question.split(" — ")[0]}: ${businessModelAnswers[f.key]}`);
  if (businessModelParagraphs.length > 0) {
    sections.push({ heading: "Business Model", paragraphs: businessModelParagraphs });
  }

  if (expenses.length > 0) {
    const capital = calculateStartupCapital({
      oneTimeCents: sumByCategory(expenses, "one_time"),
      preLaunchCents: sumByCategory(expenses, "pre_launch"),
      workingCapitalCents: sumByCategory(expenses, "working_capital"),
      contingencyPercent: revenue ? Number(revenue.contingency_percent) : 10,
    });
    sections.push({
      heading: "Startup Costs",
      paragraphs: [
        `Total startup capital required: ${formatCurrency(capital.totalCents, business.currency)} (including a ${revenue ? Number(revenue.contingency_percent) : 10}% contingency).`,
        `One-time: ${formatCurrency(capital.oneTimeCents, business.currency)} · Pre-launch: ${formatCurrency(capital.preLaunchCents, business.currency)} · Working capital: ${formatCurrency(capital.workingCapitalCents, business.currency)}`,
      ],
    });
  }

  if (revenue && revenue.price_cents > 0) {
    const contributionMarginCents = calculateContributionMarginPerUnit(
      revenue.price_cents,
      revenue.variable_cost_cents,
    );
    const contributionMarginPercent = calculateContributionMarginPercent(
      revenue.price_cents,
      revenue.variable_cost_cents,
    );
    const breakEvenUnits = calculateBreakEvenUnits(revenue.fixed_costs_cents, contributionMarginCents);
    const breakEvenRevenue = calculateBreakEvenRevenue(revenue.fixed_costs_cents, contributionMarginPercent);

    const paragraphs = [
      `Price: ${formatCurrency(revenue.price_cents, business.currency)} · Variable cost: ${formatCurrency(revenue.variable_cost_cents, business.currency)} · Contribution margin: ${formatCurrency(contributionMarginCents, business.currency)}${contributionMarginPercent !== null ? ` (${formatPercent(contributionMarginPercent)})` : ""}.`,
    ];
    if (breakEvenUnits !== null) {
      paragraphs.push(
        `Break-even: ~${Math.ceil(breakEvenUnits).toLocaleString()} units/month${breakEvenRevenue !== null ? ` (${formatCurrency(breakEvenRevenue, business.currency)} in monthly revenue)` : ""}. This is a scenario based on your assumptions, not a prediction.`,
      );
    } else {
      paragraphs.push(
        "At the current price and variable cost, this business cannot reach break-even by volume alone — the price doesn't exceed the variable cost per unit.",
      );
    }
    sections.push({ heading: "Pricing & Unit Economics", paragraphs });
  }

  const marketingParagraphs = [
    marketingAnswers.channels ? `Channels: ${marketingAnswers.channels}` : "",
    marketingAnswers.primary_channel,
    marketingAnswers.core_promise ? `Core promise: ${marketingAnswers.core_promise}` : "",
    marketingAnswers.monthly_budget ? `Monthly budget: ${marketingAnswers.monthly_budget}` : "",
  ].filter(Boolean);
  if (marketingParagraphs.length > 0) {
    sections.push({ heading: "Marketing Strategy", paragraphs: marketingParagraphs });
  }

  if (assumptions.length > 0) {
    sections.push({
      heading: "Assumptions",
      paragraphs: assumptions.map(
        (a) =>
          `${a.label}: ${a.value} — ${EVIDENCE_STATUS_LABELS[a.evidence_status]}, ${CONFIDENCE_LABELS[a.confidence].toLowerCase()}.`,
      ),
    });

    const lowConfidence = assumptions.filter((a) => a.confidence === "low");
    if (lowConfidence.length > 0) {
      sections.push({
        heading: "Risks & Open Questions",
        paragraphs: [
          `${lowConfidence.length} assumption${lowConfidence.length === 1 ? " is" : "s are"} currently low-confidence and worth validating before you invest heavily: ${lowConfidence
            .slice(0, 5)
            .map((a) => a.label)
            .join(", ")}.`,
        ],
      });
    }
  }

  if (tasks.length > 0) {
    sections.push({
      heading: "Launch Roadmap",
      paragraphs: TASK_PHASE_ORDER.filter((phase) => tasks.some((t) => t.phase === phase)).map((phase) => {
        const phaseTasks = tasks.filter((t) => t.phase === phase);
        const done = phaseTasks.filter((t) => t.status === "done").length;
        return `${TASK_PHASE_LABELS[phase]}: ${done}/${phaseTasks.length} done — ${phaseTasks.map((t) => (t.status === "done" ? `✓ ${t.title}` : t.title)).join("; ")}`;
      }),
    });
  }

  const nextActions: string[] = [];
  if (!ideaAnswers.description) nextActions.push("Complete the Idea module.");
  if (!customerAnswers.primary_customer) nextActions.push("Define your primary customer.");
  if (!valuePropAnswers.statement) nextActions.push("Draft your value proposition statement.");
  if (expenses.length === 0) nextActions.push("Estimate your startup costs.");
  if (!revenue || revenue.price_cents === 0) nextActions.push("Set your price and break-even assumptions.");
  if (competitors.length === 0) nextActions.push("Add at least one real competitor.");
  if (marketingParagraphs.length === 0) nextActions.push("Plan your marketing strategy.");
  const unvalidated = assumptions.filter((a) => a.validation_status === "unvalidated").slice(0, 3);
  for (const a of unvalidated) {
    nextActions.push(`Validate the assumption "${a.label}"${a.validation_method ? ` — ${a.validation_method}` : "."}`);
  }
  if (nextActions.length === 0) {
    nextActions.push("Review your numbers periodically as you learn more from real customers.");
  }

  const title = business.name || "Untitled business";
  const markdown = [
    `# ${title}`,
    ...sections.flatMap((s) => [`\n## ${s.heading}\n`, ...s.paragraphs.map((p) => `${p}\n`)]),
    `\n## Next Actions\n`,
    ...nextActions.map((a) => `- ${a}`),
  ].join("\n");

  return { title, sections, nextActions: nextActions.slice(0, 10), markdown };
}
