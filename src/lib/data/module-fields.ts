import type { BuilderSectionKey } from "@/types/database";

export interface ModuleField {
  key: string;
  question: string;
  whyItMatters?: string;
  example?: string;
  type: "text" | "textarea";
}

export const IDEA_FIELDS: ModuleField[] = [
  {
    key: "description",
    question: "What does your business do, in a sentence or two?",
    whyItMatters: "A clear one-line description forces you to say what you actually do, not just the industry you're in.",
    example: "We sell handmade ceramic homeware directly to customers through an online store.",
    type: "textarea",
  },
  {
    key: "problem",
    question: "What problem are you solving?",
    whyItMatters: "Every business exists because something is broken, missing, slow, or too expensive today.",
    example: "Good-quality handmade homeware is hard to find without paying gallery markups or shipping from overseas.",
    type: "textarea",
  },
  {
    key: "solution",
    question: "How does your product or service solve it?",
    example: "We work directly with local makers and sell online, cutting out the gallery markup.",
    type: "textarea",
  },
  {
    key: "product_service",
    question: "What exactly are you offering?",
    whyItMatters: "Be specific — this becomes the backbone of your pricing and financial model later.",
    example: "Ceramic mugs, bowls, and vases, sold individually or as curated gift sets.",
    type: "textarea",
  },
  {
    key: "founder_motivation",
    question: "Why you? What makes you the right person to build this?",
    whyItMatters: "Investors, partners, and even you on a hard day will ask this question.",
    example: "I've worked with independent ceramicists for six years and already have relationships with 12 makers.",
    type: "textarea",
  },
];

export const CUSTOMER_FIELDS: ModuleField[] = [
  {
    key: "primary_customer",
    question: "Who is most likely to buy from you first?",
    whyItMatters: "Not everyone who could eventually buy — who buys in month one, before you have a brand or reviews?",
    example: "Women aged 28-45 who follow home-decor accounts and already buy from independent brands online.",
    type: "textarea",
  },
  {
    key: "current_alternative",
    question: "What do they do today, instead of buying from you?",
    whyItMatters: "Every customer already has a way of solving this — even if it's a bad one, or doing nothing at all.",
    example: "They buy mass-produced homeware from big box retailers, or higher-priced pieces from galleries.",
    type: "textarea",
  },
  {
    key: "problem_frequency",
    question: "How often does this problem come up, and how painful is it?",
    whyItMatters: "A problem that happens weekly and costs real money or frustration drives action. A mild once-a-year annoyance rarely does.",
    example: "They redecorate or gift-shop a few times a year, and are frequently frustrated by generic options.",
    type: "textarea",
  },
  {
    key: "customer_job",
    question: "What is the customer trying to accomplish?",
    whyItMatters: "Focus on the underlying goal, not the product category — it reveals competitors you might be missing.",
    example: "They want their home to feel personal and considered, not like a catalog showroom.",
    type: "textarea",
  },
];

export const VALUE_PROP_FIELDS: ModuleField[] = [
  {
    key: "benefit",
    question: "What's the single biggest benefit customers get?",
    whyItMatters: "\"Better\" and \"easier\" aren't benefits — they're the shape of a benefit with the specifics removed.",
    example: "One-of-a-kind pieces made by named local artisans, delivered in days, not weeks.",
    type: "textarea",
  },
  {
    key: "alternative",
    question: "What would they use instead, if not you?",
    whyItMatters: "Every value proposition is implicitly a comparison — name it, don't leave it to the reader to guess.",
    example: "Big-box retailers, or import marketplaces with long shipping times.",
    type: "textarea",
  },
  {
    key: "differentiation",
    question: "Why would they choose you over that alternative?",
    whyItMatters: "Claims are cheap — give a reason someone would actually believe.",
    example: "Because every piece lists the maker's name and story, and ships from a domestic studio in under a week.",
    type: "textarea",
  },
];

export const MARKET_FIELDS: ModuleField[] = [
  {
    key: "industry",
    question: "What industry are you in, and how would you describe the market today?",
    whyItMatters: "A quick snapshot of the category grounds everything else in this module.",
    example: "Direct-to-consumer home décor — a large, fragmented market with no dominant player.",
    type: "textarea",
  },
  {
    key: "geography",
    question: "Where are you operating, and where might you expand?",
    example: "Starting online, shipping nationwide, with an eye on local pop-ups in year two.",
    type: "textarea",
  },
  {
    key: "trends",
    question: "What trends are working in your favor right now?",
    whyItMatters: "Timing is a real advantage — but only if you can point to evidence, not a hunch.",
    example: "Growing consumer preference for locally-made, story-driven products over mass import goods.",
    type: "textarea",
  },
  {
    key: "market_opportunity",
    question: "How big is the opportunity, realistically?",
    whyItMatters: "Be specific about what you actually know versus what you're estimating — track this as an assumption below if you don't have a hard source yet.",
    example: "No reliable public market-size data found; treating $2M in reachable local demand as an assumption to validate.",
    type: "textarea",
  },
];

export const BUSINESS_MODEL_FIELDS: ModuleField[] = [
  {
    key: "customer_segments",
    question: "Customer segments — who are you creating value for?",
    whyItMatters: "Who is your most important customer? You may be serving more than one group.",
    example: "Primary: home-decor shoppers aged 28-45. Secondary: interior designers sourcing for clients.",
    type: "textarea",
  },
  {
    key: "value_proposition",
    question: "Value proposition — what value do you deliver?",
    whyItMatters: "Pulled from your Value Proposition module — restate it briefly in the context of the business model.",
    example: "One-of-a-kind, maker-named home décor delivered in days, not weeks.",
    type: "textarea",
  },
  {
    key: "channels",
    question: "Channels — how do customers discover, evaluate, and buy from you?",
    example: "Organic Instagram and Pinterest for discovery, direct website for purchase.",
    type: "textarea",
  },
  {
    key: "customer_relationships",
    question: "Customer relationships — what kind of relationship does each segment expect?",
    example: "Self-service online, with a responsive support inbox for order issues.",
    type: "textarea",
  },
  {
    key: "revenue_streams",
    question: "Revenue streams — what do customers actually pay for, and how?",
    example: "One-time product sales, paid in full at checkout.",
    type: "textarea",
  },
  {
    key: "key_resources",
    question: "Key resources — what do you need to make the value proposition happen?",
    example: "Relationships with 12 independent ceramicists, a small warehouse, and the storefront platform.",
    type: "textarea",
  },
  {
    key: "key_activities",
    question: "Key activities — what must you do well, operationally?",
    example: "Sourcing new makers, curating the catalog, and fulfilling orders within 48 hours.",
    type: "textarea",
  },
  {
    key: "key_partners",
    question: "Key partners — who can do this better than you, or cheaper?",
    example: "A regional fulfillment partner for shipping, and a payments provider.",
    type: "textarea",
  },
  {
    key: "cost_structure",
    question: "Cost structure — what are the most important costs to run this?",
    whyItMatters: "Use the Financials module for exact numbers — this is the narrative version.",
    example: "Maker payouts are the largest cost, followed by shipping and platform fees.",
    type: "textarea",
  },
];

export const MARKETING_FIELDS: ModuleField[] = [
  {
    key: "audience_channels",
    question: "Where does your target customer already spend attention?",
    whyItMatters: "Match your channel to where your customer already is — don't guess based on where marketing \"usually\" happens.",
    example: "Instagram and Pinterest, plus home-decor blogs and newsletters.",
    type: "textarea",
  },
  {
    key: "core_promise",
    question: "What's your core promise to customers?",
    example: "Get a one-of-a-kind piece from a named local maker, delivered in under a week.",
    type: "textarea",
  },
  {
    key: "primary_channel",
    question: "Which one channel will you focus on first, and why?",
    whyItMatters: "Prove one channel works before spreading thin across many.",
    example: "Organic Instagram — it's free, matches our visual product, and where our first customers already follow similar brands.",
    type: "textarea",
  },
  {
    key: "monthly_budget",
    question: "What's your monthly marketing budget?",
    whyItMatters: "Even $0 is a real answer — it just means your first channel needs to be organic.",
    example: "$300/month, mostly on content creation and the occasional boosted post.",
    type: "text",
  },
];

export const REQUIRED_FIELDS_BY_SECTION: Partial<Record<BuilderSectionKey, string[]>> = {
  idea: IDEA_FIELDS.map((f) => f.key),
  customer: CUSTOMER_FIELDS.map((f) => f.key),
  value_proposition: VALUE_PROP_FIELDS.map((f) => f.key),
  market: MARKET_FIELDS.map((f) => f.key),
  marketing: MARKETING_FIELDS.map((f) => f.key),
  business_model: BUSINESS_MODEL_FIELDS.map((f) => f.key),
};
