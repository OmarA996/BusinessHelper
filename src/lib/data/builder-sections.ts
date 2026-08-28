export interface BuilderNavSection {
  /** Route segment under /businesses/[id]/ */
  id: string;
  label: string;
  description: string;
  /** "built" sections have a working module; "planned" ones show an honest roadmap page. */
  status: "built" | "planned";
}

export const BUILDER_NAV_SECTIONS: BuilderNavSection[] = [
  {
    id: "idea",
    label: "Idea",
    description: "Turn a vague idea into a clearly defined business concept.",
    status: "built",
  },
  {
    id: "customer",
    label: "Customer",
    description: "Define exactly who you're building this for.",
    status: "built",
  },
  {
    id: "value-proposition",
    label: "Value Proposition",
    description: "Say clearly why a customer would choose you.",
    status: "built",
  },
  {
    id: "market",
    label: "Market",
    description: "Understand your market and how you compare to competitors.",
    status: "planned",
  },
  {
    id: "business-model",
    label: "Business Model",
    description: "Map how the business creates, delivers, and captures value.",
    status: "planned",
  },
  {
    id: "financials",
    label: "Financials",
    description: "Startup costs, pricing, and your break-even point.",
    status: "built",
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Plan how customers will find and choose you.",
    status: "planned",
  },
  {
    id: "operations",
    label: "Operations",
    description: "Suppliers, fulfillment, people, and the tools you'll run on.",
    status: "planned",
  },
  {
    id: "launch",
    label: "Launch Plan",
    description: "Turn the plan into a concrete pre-launch and launch checklist.",
    status: "planned",
  },
];

export function getBuilderSection(id: string): BuilderNavSection | undefined {
  return BUILDER_NAV_SECTIONS.find((section) => section.id === id);
}

/**
 * Maps a database `builder_section_key` (used for business_answers /
 * business_assumptions rows) to the nav/route id it lives under. Several
 * DB keys collapse into the single "financials" nav section.
 */
const SECTION_KEY_TO_ROUTE_ID: Record<string, string> = {
  idea: "idea",
  customer: "customer",
  value_proposition: "value-proposition",
  market: "market",
  business_model: "business-model",
  offer_pricing: "financials",
  startup_costs: "financials",
  financials: "financials",
  marketing: "marketing",
  operations: "operations",
  launch: "launch",
};

export function builderSectionToRouteId(key: string): string {
  return SECTION_KEY_TO_ROUTE_ID[key] ?? key;
}
