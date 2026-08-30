import { MarketingHeader } from "@/components/marketing/header";
import { MarketingFooter } from "@/components/marketing/footer";
import { getOptionalUser } from "@/lib/supabase/auth";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const user = await getOptionalUser();

  return (
    <>
      <MarketingHeader isAuthenticated={!!user} />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
    </>
  );
}
