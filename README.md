# Business Builder

A guided workspace that helps aspiring entrepreneurs turn a business idea into a validated,
financially reasoned, actionable business blueprint — instead of a blank "write a business plan"
page.

This repo is a **Phase 1 foundation**: a real, working product slice built on the architecture the
full platform is meant to grow into, not a mockup. See [Roadmap](#roadmap) for what's
intentionally not built yet.

## What's built

- **Marketing site** — homepage, pricing, template library (10 templates), and a Business Academy
  (5 full articles) with real, worked-example content.
- **Auth** — email/password + Google OAuth via Supabase Auth, protected routing, RLS on every
  user-owned table.
- **Business Builder** — create a business, then work through:
  - **Idea** — problem, solution, product/service, founder motivation
  - **Customer** — primary customer, current alternative, problem frequency, customer job
  - **Value Proposition** — benefit / alternative / differentiation, with an auto-drafted
    statement you edit and approve
  - **Financials** — a Startup Cost Estimator (one-time / pre-launch / working capital +
    contingency) and a Pricing & Break-Even calculator, both wired to a single, unit-tested
    calculation engine
  - **Assumptions Center** — every claim in Customer and Value Proposition can be tagged with an
    evidence status, confidence level, and validation plan, so the app never quietly treats a
    guess as a fact
  - **Business Blueprint** — compiled automatically from what's actually been filled in (nothing
    fabricated), with Print and Copy-as-Markdown
- **Business Readiness score** — % of Blueprint sections complete; explicitly not a "success
  probability."
- Market, Business Model, Marketing, Operations, and Launch Plan appear in the Builder's roadmap
  with an honest "coming in a future update" state rather than a fake filled-in page.

## Tech stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS v4 · shadcn/ui
· Supabase (Postgres + Auth + Row Level Security) · Zod · Vitest.

Stripe and an AI provider are scaffolded for in the architecture (see [Roadmap](#roadmap)) but not
wired up yet.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your Supabase project's URL + publishable key
npm run dev
```

Without real Supabase credentials, the marketing site (`/`, `/pricing`, `/templates`, `/academy`)
works out of the box. Anything behind auth (`/dashboard`, `/businesses`, `/builder`, `/settings`)
will show a clear "Supabase isn't connected yet" error state until you connect a project.

### Connecting Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Copy its Project URL and publishable (or `anon`) key into `.env.local`.
3. Run the migrations in `supabase/migrations/` against your project, in order (via the Supabase
   CLI's `supabase db push`, or paste them into the SQL Editor). They set up the schema, Row Level
   Security policies, and seed the `plans` table.
4. In Supabase Auth settings, enable the Google provider if you want that sign-in option, and add
   `<your-app-url>/auth/callback` as a redirect URL.

### Scripts

```bash
npm run dev         # start the dev server
npm run build        # production build
npm run lint          # ESLint
npm run typecheck      # tsc --noEmit
npm run test             # Vitest (financial calculation engine, 41 tests)
```

## Project structure

```
src/
  app/
    (marketing)/       Home, pricing, templates, academy — public, indexable
    (auth)/             Login, signup
    (app)/               Dashboard, businesses, builder, settings — protected
    auth/callback/        OAuth/magic-link callback route
  components/
    ui/                  shadcn/ui primitives
    marketing/            Header, footer, template/article cards
    auth/                 Login/signup forms, Google button
    builder/               BuilderShell, StepIndicator, QuestionCard, AnswerField,
                            AssumptionTracker, StartupCostEditor, BreakEvenEditor
    dashboard/              MetricCard
    shared/                  Logo, Container, EmptyState, ErrorState
  lib/
    supabase/                 Browser / server / admin clients + proxy-safe auth helpers
    finance/                   calculations.ts — the one source of truth for every number
                                the app shows, plus calculations.test.ts
    blueprint/                  Compiles a business's data into the Blueprint document
    actions/                     Server actions (auth, business, business-answers, financials)
    data/                         Static content (templates, business types, evidence labels,
                                    builder section config) + Supabase data-access helpers
    validations/                   Zod schemas
  content/academy/*.mdx             Academy article content
  types/database.ts                  Hand-written Supabase types (see file header to regenerate)
supabase/migrations/                  SQL schema + RLS policies + seed data
```

## Architecture notes

- **One financial source of truth.** Every calculation (gross margin, break-even, CAC, LTV,
  runway, startup capital...) lives in `src/lib/finance/calculations.ts` and is unit tested against
  zero/negative/decimal/very-large inputs. No component computes a financial number inline.
- **RLS-first security.** Every user-owned table has Row Level Security enabled with
  `is_business_member` / `is_business_editor` / `is_business_owner` helper functions — the app
  layer re-checks auth on every protected route too, since a Proxy matcher can drift out of sync
  with routes (see `src/proxy.ts`).
- **`proxy.ts`, not `middleware.ts`.** Next.js 16 renamed the middleware convention to Proxy —
  this repo uses the new name throughout.
- **No fabricated data.** The Blueprint only renders sections you've actually filled in. The
  marketing pages' dashboard mockups are clearly illustrative design elements, not live data.

## Roadmap

Explicitly out of scope for this pass — see the original product spec for full detail:

- **Market, Business Model, Marketing, Operations, Launch Plan** builder modules (currently honest
  placeholders)
- **Full financial model**: 12/24/36-month P&L, cash flow, conservative/base/optimistic scenarios
  (the calculation engine already supports monthly projections — `projectMonthlyPL` — the UI for
  it doesn't exist yet)
- **AI features**: "Improve my idea," AI Business Review, market research assistance — all
  deliberately excluded from Phase 1 per the product principle that the core product must be
  useful without AI
- **Stripe billing** — plan/entitlement schema exists (`plans`, `subscriptions` tables); no
  checkout flow yet
- **PDF/DOCX export** — Blueprint currently supports Print and Copy-as-Markdown only
- **Admin panel**, **template/article DB-backed CMS** (currently static TS/MDX — intentional per
  the "start with MDX" guidance), **version history**, **collaboration/roles beyond the schema**,
  **evidence/source citations UI**, **KPI engine per business type**, **onboarding-before-signup
  flow**
