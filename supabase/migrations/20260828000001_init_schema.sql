-- Business Builder Platform — core schema (Phase 1 / MVP)
--
-- Deliberately smaller than the full data model in the product spec.
-- Tables like business_customers, business_products, business_scenarios,
-- template_versions, article_tags, ai_generations, notifications, etc.
-- are Phase 2+ and should arrive as their own migrations when those
-- features are built — see README.md "Roadmap".

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------

create type business_type as enum (
  'product', 'service', 'marketplace', 'saas', 'ecommerce',
  'physical_location', 'subscription', 'agency', 'restaurant',
  'creator', 'other'
);

create type business_stage as enum (
  'idea', 'validating', 'preparing_to_launch', 'recently_launched', 'existing_business'
);

create type business_goal as enum (
  'side_income', 'full_time_income', 'high_growth', 'local_business',
  'ecommerce_brand', 'agency_service', 'other'
);

create type business_member_role as enum ('owner', 'editor', 'viewer', 'advisor');

create type evidence_status as enum (
  'assumption', 'personal_observation', 'customer_interview',
  'survey', 'market_research', 'existing_sales_data', 'external_source'
);

create type confidence_level as enum ('low', 'medium', 'high');

create type validation_status as enum ('unvalidated', 'in_progress', 'validated', 'invalidated');

create type builder_section_key as enum (
  'idea', 'customer', 'value_proposition', 'market', 'business_model',
  'offer_pricing', 'startup_costs', 'financials', 'marketing',
  'operations', 'launch'
);

create type expense_category as enum ('one_time', 'pre_launch', 'working_capital');

create type task_status as enum ('todo', 'in_progress', 'done');
create type task_priority as enum ('low', 'medium', 'high');
create type task_phase as enum ('pre_launch', 'launch', 'post_launch');

create type template_difficulty as enum ('beginner', 'intermediate', 'advanced');

create type plan_tier as enum ('free', 'pro', 'advisor');

create type subscription_status as enum (
  'active', 'trialing', 'past_due', 'canceled', 'incomplete'
);

-- ---------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  locale text not null default 'en',
  default_currency text not null default 'USD',
  plan plan_tier not null default 'free',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- businesses
-- ---------------------------------------------------------------------

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text,
  business_type business_type not null default 'other',
  stage business_stage not null default 'idea',
  goal business_goal,
  country text,
  currency text not null default 'USD',
  city text,
  budget_cents bigint,
  readiness_score smallint not null default 0 check (readiness_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index businesses_owner_id_idx on public.businesses (owner_id);

create trigger businesses_set_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- business_members
-- ---------------------------------------------------------------------

create table public.business_members (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role business_member_role not null default 'viewer',
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create index business_members_business_id_idx on public.business_members (business_id);
create index business_members_user_id_idx on public.business_members (user_id);

-- Auto-add the creator as `owner` whenever a business is created.
create or replace function public.handle_new_business()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.business_members (business_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (business_id, user_id) do nothing;
  return new;
end;
$$;

create trigger on_business_created
  after insert on public.businesses
  for each row execute function public.handle_new_business();

-- ---------------------------------------------------------------------
-- Membership helper functions (security definer to avoid RLS recursion)
-- ---------------------------------------------------------------------

create or replace function public.is_business_member(target_business_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.business_members
    where business_id = target_business_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_business_editor(target_business_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.business_members
    where business_id = target_business_id
      and user_id = auth.uid()
      and role in ('owner', 'editor')
  );
$$;

create or replace function public.is_business_owner(target_business_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.business_members
    where business_id = target_business_id
      and user_id = auth.uid()
      and role = 'owner'
  );
$$;

-- ---------------------------------------------------------------------
-- business_answers — flexible per-module Q&A storage
-- ---------------------------------------------------------------------

create table public.business_answers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  section builder_section_key not null,
  field_key text not null,
  value jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, section, field_key)
);

create index business_answers_business_id_idx on public.business_answers (business_id);

create trigger business_answers_set_updated_at
  before update on public.business_answers
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- business_assumptions — the Assumptions Center
-- ---------------------------------------------------------------------

create table public.business_assumptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  section builder_section_key not null,
  label text not null,
  value text not null,
  evidence_status evidence_status not null default 'assumption',
  confidence confidence_level not null default 'low',
  validation_method text,
  validation_status validation_status not null default 'unvalidated',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index business_assumptions_business_id_idx on public.business_assumptions (business_id);

create trigger business_assumptions_set_updated_at
  before update on public.business_assumptions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- business_competitors
-- ---------------------------------------------------------------------

create table public.business_competitors (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  category text,
  price_cents bigint,
  target_customer text,
  strengths text,
  weaknesses text,
  positioning text,
  channels text,
  notes text,
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index business_competitors_business_id_idx on public.business_competitors (business_id);

create trigger business_competitors_set_updated_at
  before update on public.business_competitors
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- business_expenses — startup cost line items
-- ---------------------------------------------------------------------

create table public.business_expenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  category expense_category not null,
  name text not null,
  amount_cents bigint not null default 0 check (amount_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index business_expenses_business_id_idx on public.business_expenses (business_id);

create trigger business_expenses_set_updated_at
  before update on public.business_expenses
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- business_revenue_assumptions — pricing / break-even inputs (one row per business for MVP)
-- ---------------------------------------------------------------------

create table public.business_revenue_assumptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses (id) on delete cascade,
  price_cents bigint not null default 0 check (price_cents >= 0),
  variable_cost_cents bigint not null default 0 check (variable_cost_cents >= 0),
  fixed_costs_cents bigint not null default 0 check (fixed_costs_cents >= 0),
  target_monthly_units integer check (target_monthly_units is null or target_monthly_units >= 0),
  contingency_percent numeric(5, 2) not null default 10 check (contingency_percent >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger business_revenue_assumptions_set_updated_at
  before update on public.business_revenue_assumptions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- business_tasks — launch plan
-- ---------------------------------------------------------------------

create table public.business_tasks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  title text not null,
  description text,
  phase task_phase not null default 'pre_launch',
  priority task_priority not null default 'medium',
  status task_status not null default 'todo',
  due_date date,
  source_module builder_section_key,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index business_tasks_business_id_idx on public.business_tasks (business_id);

create trigger business_tasks_set_updated_at
  before update on public.business_tasks
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- templates — catalog metadata (files/content for MVP are static assets;
-- see src/lib/data/templates.ts). This table exists so Phase 2's admin
-- panel can take over as the source of truth without a schema change.
-- ---------------------------------------------------------------------

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  description text not null,
  difficulty template_difficulty not null default 'beginner',
  best_for text[] not null default '{}',
  format text not null default 'PDF',
  is_premium boolean not null default false,
  file_url text,
  builder_section builder_section_key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger templates_set_updated_at
  before update on public.templates
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- articles — Academy metadata (article body for MVP lives in MDX under
-- src/content/academy; see README "Roadmap" for the future headless CMS).
-- ---------------------------------------------------------------------

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  category text not null,
  author text not null,
  published_at timestamptz,
  related_templates text[] not null default '{}',
  related_builder_section builder_section_key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- plans + subscriptions — billing/entitlements
-- ---------------------------------------------------------------------

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  key plan_tier not null unique,
  name text not null,
  monthly_price_cents bigint,
  features jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_key plan_tier not null default 'free',
  stripe_customer_id text,
  stripe_subscription_id text,
  status subscription_status not null default 'active',
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index subscriptions_user_id_idx on public.subscriptions (user_id);

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();
