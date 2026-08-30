"use client";

import { useEffect } from "react";
import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isSupabaseUnconfigured = error.message?.includes("URL and Key are required");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex min-h-[60vh] items-center justify-center py-16">
      <ErrorState
        className="max-w-md"
        title={
          isSupabaseUnconfigured
            ? "Supabase isn't connected yet"
            : "Something needs your attention"
        }
        description={
          isSupabaseUnconfigured
            ? "This page needs a real Supabase project to work. Copy .env.example to .env.local and fill in your project's URL and publishable key, then restart the app."
            : "An unexpected error occurred while loading this page."
        }
        action={
          <Button size="sm" variant="outline" onClick={reset}>
            Try again
          </Button>
        }
      />
    </Container>
  );
}
