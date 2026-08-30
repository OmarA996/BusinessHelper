/**
 * Static mirror of the `plans` table seed (supabase/migrations/..._seed_plans.sql).
 * Once Stripe is wired up (see README "Roadmap"), the pricing page should
 * read from the `plans` table instead so price changes don't need a deploy.
 */
export interface PlanDisplay {
  key: "free" | "pro" | "advisor";
  name: string;
  monthlyPrice: number | null;
  tagline: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

export const PLANS: PlanDisplay[] = [
  {
    key: "free",
    name: "Free",
    monthlyPrice: 0,
    tagline: "Everything you need to plan your first business.",
    features: [
      "1 business",
      "The full core Builder — idea, customer, value proposition, financials",
      "Startup cost & break-even calculators",
      "Core template library",
      "Business Academy access",
      "Print your Business Blueprint",
    ],
    cta: "Start Building",
  },
  {
    key: "pro",
    name: "Pro",
    monthlyPrice: 29,
    tagline: "For founders ready to go deeper.",
    features: [
      "Unlimited businesses",
      "Advanced financial scenarios (conservative / base / optimistic)",
      "AI Business Review",
      "All templates",
      "PDF & DOCX exports",
      "Assumption validation tracking",
    ],
    cta: "Upgrade to Pro",
    highlighted: true,
  },
  {
    key: "advisor",
    name: "Advisor",
    monthlyPrice: 99,
    tagline: "For consultants and mentors managing multiple clients.",
    features: [
      "Everything in Pro",
      "Multiple client workspaces",
      "Team collaboration",
      "Branded reports",
      "Priority support",
    ],
    cta: "Contact us",
  },
];
