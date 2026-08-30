import { Topbar } from "@/components/app/topbar";
import { requireUser } from "@/lib/supabase/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Topbar email={user.email ?? ""} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
