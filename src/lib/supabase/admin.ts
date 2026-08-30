import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Service-role Supabase client. Bypasses Row Level Security entirely.
 *
 * Only import this from trusted server contexts (route handlers, server
 * actions, cron/webhook handlers) that perform their own authorization —
 * e.g. verifying a Stripe webhook signature, or admin-only routes gated
 * on profiles.plan / a server-checked role. Never import from a Client
 * Component, and never forward this client's results without re-checking
 * that the caller is allowed to see them.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
