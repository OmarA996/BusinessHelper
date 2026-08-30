import { z } from "zod";

export const createBusinessSchema = z.object({
  name: z.string().trim().max(120).optional().or(z.literal("")),
  businessType: z.enum([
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
  ]),
  stage: z.enum(["idea", "validating", "preparing_to_launch", "recently_launched", "existing_business"]),
  goal: z
    .enum(["side_income", "full_time_income", "high_growth", "local_business", "ecommerce_brand", "agency_service", "other"])
    .optional(),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  currency: z.string().trim().length(3).default("USD"),
  budget: z.coerce.number().nonnegative().optional(),
});

export type CreateBusinessInput = z.infer<typeof createBusinessSchema>;

export const saveAnswerSchema = z.object({
  businessId: z.uuid(),
  section: z.enum([
    "idea",
    "customer",
    "value_proposition",
    "market",
    "business_model",
    "offer_pricing",
    "startup_costs",
    "financials",
    "marketing",
    "operations",
    "launch",
  ]),
  fieldKey: z.string().min(1).max(80),
  value: z.string().max(4000),
});

export const saveAssumptionSchema = z.object({
  businessId: z.uuid(),
  section: saveAnswerSchema.shape.section,
  label: z.string().trim().min(1).max(160),
  value: z.string().trim().min(1).max(500),
  evidenceStatus: z.enum([
    "assumption",
    "personal_observation",
    "customer_interview",
    "survey",
    "market_research",
    "existing_sales_data",
    "external_source",
  ]),
  confidence: z.enum(["low", "medium", "high"]),
  validationMethod: z.string().trim().max(300).optional().or(z.literal("")),
});
