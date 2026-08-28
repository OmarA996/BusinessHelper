import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/supabase/auth";
import { signOut } from "@/lib/actions/auth";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <Container className="max-w-lg py-16">
      <h1 className="font-heading text-2xl font-semibold text-foreground">Settings</h1>

      <div className="mt-8 rounded-xl border border-border bg-card p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Account
        </p>
        <p className="mt-2 text-sm text-foreground">{user.email}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Full profile editing, plan management, and data export are coming in a future update.
        </p>
      </div>

      <form action={signOut} className="mt-6">
        <Button type="submit" variant="outline">
          Sign out
        </Button>
      </form>
    </Container>
  );
}
