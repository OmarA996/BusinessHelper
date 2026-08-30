-- Adds the founder assumptions needed for a multi-month P&L projection
-- (spec §23/§24: growth rate, starting cash) to the existing single-row
-- revenue assumptions table.

alter table public.business_revenue_assumptions
  add column monthly_growth_rate numeric(6, 4) not null default 0,
  add column starting_cash_cents bigint not null default 0 check (starting_cash_cents >= 0);
