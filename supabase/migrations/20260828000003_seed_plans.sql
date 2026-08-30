-- Structural seed data (not test fixtures) — the plan/entitlement rows
-- the billing system reads at runtime. Prices are illustrative; wire real
-- Stripe price IDs into `features` (or a dedicated column) in Phase 2.

insert into public.plans (key, name, monthly_price_cents, features) values
  ('free', 'Free', 0, jsonb_build_object(
    'businesses', 1,
    'ai_business_review', false,
    'advanced_scenarios', false,
    'exports', jsonb_build_array('print'),
    'templates', 'core'
  )),
  ('pro', 'Pro', 2900, jsonb_build_object(
    'businesses', null,
    'ai_business_review', true,
    'advanced_scenarios', true,
    'exports', jsonb_build_array('print', 'pdf', 'docx'),
    'templates', 'all'
  )),
  ('advisor', 'Advisor', 9900, jsonb_build_object(
    'businesses', null,
    'ai_business_review', true,
    'advanced_scenarios', true,
    'exports', jsonb_build_array('print', 'pdf', 'docx', 'branded'),
    'templates', 'all',
    'collaboration', true,
    'client_workspaces', true
  ))
on conflict (key) do nothing;
