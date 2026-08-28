-- Row Level Security. Every user-owned table enforces ownership here —
-- the application code must never be the only thing standing between a
-- request and another user's business data.

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.business_answers enable row level security;
alter table public.business_assumptions enable row level security;
alter table public.business_competitors enable row level security;
alter table public.business_expenses enable row level security;
alter table public.business_revenue_assumptions enable row level security;
alter table public.business_tasks enable row level security;
alter table public.templates enable row level security;
alter table public.articles enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;

-- ---------------------------------------------------------------------
-- profiles — a user can only read/update their own profile
-- ---------------------------------------------------------------------

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Insert happens via the handle_new_user trigger (security definer), not
-- directly by the client, so no insert policy is needed for normal use.

-- ---------------------------------------------------------------------
-- businesses
-- ---------------------------------------------------------------------

create policy "businesses_select_member" on public.businesses
  for select using (public.is_business_member(id));

create policy "businesses_insert_owner" on public.businesses
  for insert with check (owner_id = auth.uid());

create policy "businesses_update_editor" on public.businesses
  for update using (public.is_business_editor(id));

create policy "businesses_delete_owner" on public.businesses
  for delete using (public.is_business_owner(id));

-- ---------------------------------------------------------------------
-- business_members
-- ---------------------------------------------------------------------

create policy "business_members_select_member" on public.business_members
  for select using (public.is_business_member(business_id));

create policy "business_members_insert_owner" on public.business_members
  for insert with check (public.is_business_owner(business_id));

create policy "business_members_update_owner" on public.business_members
  for update using (public.is_business_owner(business_id));

create policy "business_members_delete_owner" on public.business_members
  for delete using (public.is_business_owner(business_id));

-- ---------------------------------------------------------------------
-- Generic per-business child tables: members can read, owner/editor can write.
-- ---------------------------------------------------------------------

create policy "business_answers_select_member" on public.business_answers
  for select using (public.is_business_member(business_id));
create policy "business_answers_write_editor" on public.business_answers
  for all using (public.is_business_editor(business_id))
  with check (public.is_business_editor(business_id));

create policy "business_assumptions_select_member" on public.business_assumptions
  for select using (public.is_business_member(business_id));
create policy "business_assumptions_write_editor" on public.business_assumptions
  for all using (public.is_business_editor(business_id))
  with check (public.is_business_editor(business_id));

create policy "business_competitors_select_member" on public.business_competitors
  for select using (public.is_business_member(business_id));
create policy "business_competitors_write_editor" on public.business_competitors
  for all using (public.is_business_editor(business_id))
  with check (public.is_business_editor(business_id));

create policy "business_expenses_select_member" on public.business_expenses
  for select using (public.is_business_member(business_id));
create policy "business_expenses_write_editor" on public.business_expenses
  for all using (public.is_business_editor(business_id))
  with check (public.is_business_editor(business_id));

create policy "business_revenue_assumptions_select_member" on public.business_revenue_assumptions
  for select using (public.is_business_member(business_id));
create policy "business_revenue_assumptions_write_editor" on public.business_revenue_assumptions
  for all using (public.is_business_editor(business_id))
  with check (public.is_business_editor(business_id));

create policy "business_tasks_select_member" on public.business_tasks
  for select using (public.is_business_member(business_id));
create policy "business_tasks_write_editor" on public.business_tasks
  for all using (public.is_business_editor(business_id))
  with check (public.is_business_editor(business_id));

-- ---------------------------------------------------------------------
-- templates / articles / plans — public catalog content, readable by
-- anyone (including anonymous marketing-page visitors); writes are
-- admin-only and go through the service-role client, so no write policy
-- is defined here (RLS defaults to deny).
-- ---------------------------------------------------------------------

create policy "templates_select_all" on public.templates
  for select using (true);

create policy "articles_select_all" on public.articles
  for select using (true);

create policy "plans_select_all" on public.plans
  for select using (true);

-- ---------------------------------------------------------------------
-- subscriptions — a user can read their own billing state; writes come
-- from the Stripe webhook handler via the service-role client only.
-- ---------------------------------------------------------------------

create policy "subscriptions_select_own" on public.subscriptions
  for select using (auth.uid() = user_id);
