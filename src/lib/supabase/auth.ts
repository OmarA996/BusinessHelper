import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Fetches the signed-in user for use in Server Components / Server Actions.
 * proxy.ts already redirects unauthenticated requests away from protected
 * routes, but every data-access path re-checks here too — per Next.js's own
 * guidance, a Proxy matcher can drift out of sync with routes, so
 * authorization must never rely on Proxy alone.
 */
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

/**
 * Best-effort current user for public/marketing pages, where a signed-out
 * visitor (or a Supabase project that isn't connected yet) is a normal
 * state, not an error — used only to toggle "Sign in" vs "Dashboard" in
 * the header.
 */
export async function getOptionalUser() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return null;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}
