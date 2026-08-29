/**
 * Hand-written types matching supabase/migrations/*.sql.
 *
 * Once a real Supabase project exists, replace this file by running:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.ts
 * Keep the shape (Database.public.Tables.<table>.Row/Insert/Update) so
 * existing imports keep working after regeneration.
 */

export type BusinessType =
  | "product"
  | "service"
  | "marketplace"
  | "saas"
  | "ecommerce"
  | "physical_location"
  | "subscription"
  | "agency"
  | "restaurant"
  | "creator"
  | "other";

export type BusinessStage =
  | "idea"
  | "validating"
  | "preparing_to_launch"
  | "recently_launched"
  | "existing_business";

export type BusinessGoal =
  | "side_income"
  | "full_time_income"
  | "high_growth"
  | "local_business"
  | "ecommerce_brand"
  | "agency_service"
  | "other";

export type EvidenceStatus =
  | "assumption"
  | "personal_observation"
  | "customer_interview"
  | "survey"
  | "market_research"
  | "existing_sales_data"
  | "external_source";

export type ConfidenceLevel = "low" | "medium" | "high";

export type ValidationStatus = "unvalidated" | "in_progress" | "validated" | "invalidated";

export type BuilderSectionKey =
  | "idea"
  | "customer"
  | "value_proposition"
  | "market"
  | "business_model"
  | "offer_pricing"
  | "startup_costs"
  | "financials"
  | "marketing"
  | "operations"
  | "launch";

export type ExpenseCategory = "one_time" | "pre_launch" | "working_capital";

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type TaskPhase = "pre_launch" | "launch" | "post_launch";

export type PlanTier = "free" | "pro" | "advisor";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          locale: string;
          default_currency: string;
          plan: PlanTier;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["profiles"]["Row"], "id">> & {
          id: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
        Relationships: [];
      };
      businesses: {
        Row: {
          id: string;
          owner_id: string;
          name: string | null;
          business_type: BusinessType;
          stage: BusinessStage;
          goal: BusinessGoal | null;
          country: string | null;
          currency: string;
          city: string | null;
          budget_cents: number | null;
          readiness_score: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["businesses"]["Row"], "id" | "owner_id">> & {
          owner_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["businesses"]["Row"]>;
        Relationships: [];
      };
      business_members: {
        Row: {
          id: string;
          business_id: string;
          user_id: string;
          role: "owner" | "editor" | "viewer" | "advisor";
          created_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["business_members"]["Row"], "id">> & {
          business_id: string;
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["business_members"]["Row"]>;
        Relationships: [];
      };
      business_answers: {
        Row: {
          id: string;
          business_id: string;
          section: BuilderSectionKey;
          field_key: string;
          value: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["business_answers"]["Row"], "id">> & {
          business_id: string;
          section: BuilderSectionKey;
          field_key: string;
        };
        Update: Partial<Database["public"]["Tables"]["business_answers"]["Row"]>;
        Relationships: [];
      };
      business_assumptions: {
        Row: {
          id: string;
          business_id: string;
          section: BuilderSectionKey;
          label: string;
          value: string;
          evidence_status: EvidenceStatus;
          confidence: ConfidenceLevel;
          validation_method: string | null;
          validation_status: ValidationStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["business_assumptions"]["Row"], "id">> & {
          business_id: string;
          section: BuilderSectionKey;
          label: string;
          value: string;
        };
        Update: Partial<Database["public"]["Tables"]["business_assumptions"]["Row"]>;
        Relationships: [];
      };
      business_competitors: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          category: string | null;
          price_cents: number | null;
          target_customer: string | null;
          strengths: string | null;
          weaknesses: string | null;
          positioning: string | null;
          channels: string | null;
          notes: string | null;
          source_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["business_competitors"]["Row"], "id">> & {
          business_id: string;
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["business_competitors"]["Row"]>;
        Relationships: [];
      };
      business_expenses: {
        Row: {
          id: string;
          business_id: string;
          category: ExpenseCategory;
          name: string;
          amount_cents: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["business_expenses"]["Row"], "id">> & {
          business_id: string;
          category: ExpenseCategory;
          name: string;
          amount_cents: number;
        };
        Update: Partial<Database["public"]["Tables"]["business_expenses"]["Row"]>;
        Relationships: [];
      };
      business_revenue_assumptions: {
        Row: {
          id: string;
          business_id: string;
          price_cents: number;
          variable_cost_cents: number;
          fixed_costs_cents: number;
          target_monthly_units: number | null;
          contingency_percent: number;
          monthly_growth_rate: number;
          starting_cash_cents: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["business_revenue_assumptions"]["Row"], "id">> & {
          business_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["business_revenue_assumptions"]["Row"]>;
        Relationships: [];
      };
      business_tasks: {
        Row: {
          id: string;
          business_id: string;
          title: string;
          description: string | null;
          phase: TaskPhase;
          priority: TaskPriority;
          status: TaskStatus;
          due_date: string | null;
          source_module: BuilderSectionKey | null;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["business_tasks"]["Row"], "id">> & {
          business_id: string;
          title: string;
          phase: TaskPhase;
        };
        Update: Partial<Database["public"]["Tables"]["business_tasks"]["Row"]>;
        Relationships: [];
      };
      templates: {
        Row: {
          id: string;
          slug: string;
          title: string;
          category: string;
          description: string;
          difficulty: "beginner" | "intermediate" | "advanced";
          best_for: string[];
          format: string;
          is_premium: boolean;
          file_url: string | null;
          builder_section: BuilderSectionKey | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["templates"]["Row"], "id">> & {
          slug: string;
          title: string;
          category: string;
          description: string;
        };
        Update: Partial<Database["public"]["Tables"]["templates"]["Row"]>;
        Relationships: [];
      };
      articles: {
        Row: {
          id: string;
          slug: string;
          title: string;
          excerpt: string;
          category: string;
          author: string;
          published_at: string | null;
          updated_at: string;
          related_templates: string[];
          related_builder_section: BuilderSectionKey | null;
          created_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["articles"]["Row"], "id">> & {
          slug: string;
          title: string;
          excerpt: string;
          category: string;
          author: string;
        };
        Update: Partial<Database["public"]["Tables"]["articles"]["Row"]>;
        Relationships: [];
      };
      plans: {
        Row: {
          id: string;
          key: PlanTier;
          name: string;
          monthly_price_cents: number | null;
          features: Json;
          created_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["plans"]["Row"], "id">> & {
          key: PlanTier;
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["plans"]["Row"]>;
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan_key: PlanTier;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          status: "active" | "trialing" | "past_due" | "canceled" | "incomplete";
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["subscriptions"]["Row"], "id">> & {
          user_id: string;
          plan_key: PlanTier;
        };
        Update: Partial<Database["public"]["Tables"]["subscriptions"]["Row"]>;
        Relationships: [];
      };
    };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
