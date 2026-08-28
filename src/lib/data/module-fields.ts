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

export const REQUIRED_FIELDS_BY_SECTION: Partial<Record<BuilderSectionKey, string[]>> = {
  idea: IDEA_FIELDS.map((f) => f.key),
  customer: CUSTOMER_FIELDS.map((f) => f.key),
  value_proposition: VALUE_PROP_FIELDS.map((f) => f.key),
};
