import type { BusinessGoal, BusinessStage, BusinessType } from "@/types/database";

export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  product: "Product",
  service: "Service",
  marketplace: "Marketplace",
  saas: "SaaS",
  ecommerce: "eCommerce",
  physical_location: "Physical location",
  subscription: "Subscription",
  agency: "Agency",
  restaurant: "Restaurant / Food",
  creator: "Creator business",
  other: "Other",
};

export const BUSINESS_TYPE_OPTIONS: BusinessType[] = [
  "product",
  "service",
  "marketplace",
  "saas",
  "ecommerce",
  "physical_location",
  "subscription",
  "agency",
  "restaurant",
  "creator",
  "other",
];

export const BUSINESS_STAGE_LABELS: Record<BusinessStage, string> = {
  idea: "Just an idea",
  validating: "Validating",
  preparing_to_launch: "Preparing to launch",
  recently_launched: "Recently launched",
  existing_business: "Existing business",
};

export const BUSINESS_STAGE_OPTIONS: BusinessStage[] = [
  "idea",
  "validating",
  "preparing_to_launch",
  "recently_launched",
  "existing_business",
];

export const BUSINESS_GOAL_LABELS: Record<BusinessGoal, string> = {
  side_income: "Side income",
  full_time_income: "Full-time income",
  high_growth: "High-growth company",
  local_business: "Local business",
  ecommerce_brand: "eCommerce brand",
  agency_service: "Agency / service business",
  other: "Other",
};

export const BUSINESS_GOAL_OPTIONS: BusinessGoal[] = [
  "side_income",
  "full_time_income",
  "high_growth",
  "local_business",
  "ecommerce_brand",
  "agency_service",
  "other",
];

export const CURRENCY_OPTIONS = ["USD", "EUR", "GBP", "EGP", "SAR", "AED"];
