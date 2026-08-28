import type { BuilderSectionKey } from "@/types/database";

export type TemplateCategory = "Business Strategy" | "Finance" | "Marketing" | "Operations";

export interface TemplateSection {
  heading: string;
  items: string[];
}

export interface Template {
  slug: string;
  title: string;
  category: TemplateCategory;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  bestFor: string[];
  format: string;
  isPremium: boolean;
  /** Which Builder module this template's "Use in Builder" button opens, if any. */
  builderSection?: BuilderSectionKey;
  sections: TemplateSection[];
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "Business Strategy",
  "Finance",
  "Marketing",
  "Operations",
];

export const TEMPLATES: Template[] = [
  {
    slug: "business-model-canvas",
    title: "Business Model Canvas",
    category: "Business Strategy",
    description:
      "See your entire business on one page: who you serve, what you offer, and how you make money.",
    difficulty: "Beginner",
    bestFor: ["First-time founders", "Testing a new idea", "Pitching to a partner or mentor"],
    format: "Guide",
    isPremium: false,
    builderSection: "business_model",
    sections: [
      {
        heading: "Customer Segments",
        items: ["Who are you creating value for?", "Who is your most important customer?"],
      },
      {
        heading: "Value Proposition",
        items: ["What problem are you solving?", "What makes you different from alternatives?"],
      },
      {
        heading: "Channels",
        items: ["How will customers discover you?", "How will you deliver your value proposition?"],
      },
      {
        heading: "Customer Relationships",
        items: ["What type of relationship does each segment expect?", "How costly is it to maintain?"],
      },
      {
        heading: "Revenue Streams",
        items: ["What are customers actually willing to pay for?", "How do they prefer to pay?"],
      },
      {
        heading: "Key Resources, Activities & Partners",
        items: [
          "What resources does your value proposition require?",
          "What must you do well operationally?",
          "Who can do this better than you, cheaper?",
        ],
      },
      {
        heading: "Cost Structure",
        items: ["What are the most important costs?", "Which resources/activities are most expensive?"],
      },
    ],
  },
  {
    slug: "swot-analysis",
    title: "SWOT Analysis",
    category: "Business Strategy",
    description:
      "A fast, honest look at your strengths, weaknesses, opportunities, and threats before you commit capital.",
    difficulty: "Beginner",
    bestFor: ["Validating an idea", "Deciding whether to pivot", "Quarterly strategy check-ins"],
    format: "Guide",
    isPremium: false,
    sections: [
      { heading: "Strengths", items: ["What do you do better than most competitors?", "What unique assets do you have (skills, network, capital)?"] },
      { heading: "Weaknesses", items: ["Where are you under-resourced?", "What do competitors do better than you?"] },
      { heading: "Opportunities", items: ["What market trends could you take advantage of?", "Is there an underserved segment?"] },
      { heading: "Threats", items: ["What could a competitor do to hurt you?", "What external factors (economic, regulatory) put you at risk?"] },
    ],
  },
  {
    slug: "competitor-analysis",
    title: "Competitor Analysis",
    category: "Business Strategy",
    description:
      "Map the businesses your customers already consider so you know exactly how to position against them.",
    difficulty: "Intermediate",
    bestFor: ["Crowded markets", "Pricing decisions", "Positioning and messaging"],
    format: "Guide",
    isPremium: false,
    builderSection: "market",
    sections: [
      { heading: "Identify 3-5 real competitors", items: ["Direct: solve the same problem, same way", "Indirect: solve the same problem, differently", "Include the customer's current default: doing nothing, or DIY"] },
      { heading: "For each competitor, record", items: ["Price and what's included at that price", "Target customer", "Strengths and weaknesses", "Where they're strong: price, quality, convenience, selection, or brand"] },
      { heading: "Build the comparison", items: ["Score yourself and each competitor 1-5 on the factors that matter to your customer", "Be honest about where you lose, not just where you win"] },
      { heading: "Always cite your source", items: ["Public pricing page, a purchase you made, a review site — never a guess presented as fact"] },
    ],
  },
  {
    slug: "customer-persona",
    title: "Customer Persona",
    category: "Business Strategy",
    description: "Turn 'everyone' into a specific person you can actually design a product and message for.",
    difficulty: "Beginner",
    bestFor: ["Clarifying who to market to", "Writing better ad copy", "Product decisions"],
    format: "Guide",
    isPremium: false,
    builderSection: "customer",
    sections: [
      { heading: "Who they are", items: ["Age range, life stage, occupation", "Where they live, how they spend their time"] },
      { heading: "What they're trying to do", items: ["The job they're trying to get done", "How they solve this today, without you"] },
      { heading: "What's in the way", items: ["Pains: what makes the current solution frustrating, slow, or expensive", "What would have to be true for them to switch"] },
      { heading: "How you'll reach them", items: ["Where do they already spend attention?", "Who or what do they trust for recommendations?"] },
    ],
  },
  {
    slug: "startup-budget",
    title: "Startup Budget",
    category: "Finance",
    description: "Plan exactly how much capital you need before you launch — one-time, pre-launch, and working capital.",
    difficulty: "Beginner",
    bestFor: ["First-time founders", "Raising or saving the right amount", "Avoiding a mid-launch cash crunch"],
    format: "Calculator",
    isPremium: false,
    builderSection: "startup_costs",
    sections: [
      { heading: "One-time costs", items: ["Equipment, furniture, technology", "Legal setup, licenses, deposits", "Initial inventory, branding, website"] },
      { heading: "Pre-launch costs", items: ["Product development and testing/samples", "Photography and pre-launch marketing"] },
      { heading: "Working capital", items: ["1-3 months of rent, payroll, software, and inventory before revenue is steady"] },
      { heading: "Contingency", items: ["Add 10-20% on top for the costs you haven't thought of yet"] },
    ],
  },
  {
    slug: "pricing-break-even",
    title: "Pricing & Break-Even Calculator",
    category: "Finance",
    description: "Find the price and sales volume where your business stops losing money and starts making it.",
    difficulty: "Beginner",
    bestFor: ["Setting your first price", "Deciding if a discount still makes sense", "Investor conversations"],
    format: "Calculator",
    isPremium: false,
    builderSection: "financials",
    sections: [
      { heading: "Gross margin", items: ["Price minus cost of goods sold, divided by price"] },
      { heading: "Contribution margin", items: ["Price minus variable cost per unit — what each sale contributes toward fixed costs"] },
      { heading: "Break-even units", items: ["Fixed costs divided by contribution margin per unit"] },
      { heading: "Break-even revenue", items: ["Fixed costs divided by contribution margin percent"] },
    ],
  },
  {
    slug: "one-page-business-plan",
    title: "One-Page Business Plan",
    category: "Finance",
    description: "The shortest version of your plan that still answers every question an investor or lender will ask.",
    difficulty: "Beginner",
    bestFor: ["A quick gut-check on an idea", "Sharing your plan with a mentor", "A starting point before the full Blueprint"],
    format: "Guide",
    isPremium: false,
    sections: [
      { heading: "Problem & solution", items: ["What problem exists, and how you solve it"] },
      { heading: "Customer & market", items: ["Who buys, and how big is the opportunity"] },
      { heading: "Business model", items: ["How you make money, and your unit economics"] },
      { heading: "Go-to-market", items: ["How your first 100 customers find you"] },
      { heading: "The ask", items: ["What you need — capital, time, or a decision — and why"] },
    ],
  },
  {
    slug: "marketing-plan",
    title: "Marketing Plan",
    category: "Marketing",
    description: "Turn 'we should do marketing' into a specific channel plan and budget you can actually execute.",
    difficulty: "Intermediate",
    bestFor: ["Planning your first 90 days", "Allocating a limited budget", "Aligning a small team"],
    format: "Guide",
    isPremium: false,
    builderSection: "marketing",
    sections: [
      { heading: "Positioning", items: ["Target customer, category, core promise, and what makes you different"] },
      { heading: "Channels", items: ["Pick 1-2 channels to go deep on before spreading thin", "Match the channel to where your customer already pays attention"] },
      { heading: "The funnel", items: ["Awareness → Interest → Consideration → Purchase → Retention → Referral"] },
      { heading: "Budget & KPIs", items: ["Monthly spend by channel", "The 2-3 metrics that tell you if it's working (CAC, conversion rate, ROAS)"] },
    ],
  },
  {
    slug: "customer-journey-map",
    title: "Customer Journey Map",
    category: "Marketing",
    description: "Walk through your business the way a real customer does, from first contact to repeat purchase.",
    difficulty: "Intermediate",
    bestFor: ["Improving conversion", "Finding drop-off points", "Onboarding and retention"],
    format: "Guide",
    isPremium: false,
    sections: [
      { heading: "Awareness", items: ["Where do they first hear about you?"] },
      { heading: "Consideration", items: ["What questions do they need answered before buying?", "What could make them hesitate?"] },
      { heading: "Purchase", items: ["How frictionless is checkout or sign-up?"] },
      { heading: "Retention & referral", items: ["What makes them come back?", "What would make them tell a friend?"] },
    ],
  },
  {
    slug: "sop-template",
    title: "Standard Operating Procedure (SOP)",
    category: "Operations",
    description: "Document a repeatable process once so you — or someone you hire — can run it consistently.",
    difficulty: "Beginner",
    bestFor: ["Preparing to hire your first employee", "Reducing mistakes in repeated tasks", "Franchising or licensing later"],
    format: "Guide",
    isPremium: false,
    builderSection: "operations",
    sections: [
      { heading: "Purpose", items: ["What this process accomplishes, and when to use it"] },
      { heading: "Steps", items: ["Numbered, specific steps — written so someone with no context could follow them"] },
      { heading: "Tools & access needed", items: ["Software, accounts, or physical tools required"] },
      { heading: "Common mistakes", items: ["What usually goes wrong, and how to avoid it"] },
    ],
  },
];

export function getTemplateBySlug(slug: string): Template | undefined {
  return TEMPLATES.find((template) => template.slug === slug);
}

export function getTemplatesByCategory(category: TemplateCategory): Template[] {
  return TEMPLATES.filter((template) => template.category === category);
}
