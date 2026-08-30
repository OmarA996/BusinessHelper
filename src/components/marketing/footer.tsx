import Link from "next/link";
import { Logo } from "@/components/shared/logo";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Product",
    links: [
      { href: "/builder/new", label: "Business Builder" },
      { href: "/templates", label: "Templates" },
      { href: "/academy", label: "Academy" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "Templates",
    links: [
      { href: "/templates?category=Business+Strategy", label: "Business Strategy" },
      { href: "/templates?category=Finance", label: "Finance" },
      { href: "/templates?category=Marketing", label: "Marketing" },
      { href: "/templates?category=Operations", label: "Operations" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Sign in" },
      { href: "/signup", label: "Create account" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-muted/20">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2">
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              A guided workspace that helps aspiring entrepreneurs turn a business idea into a
              validated, financially reasoned, actionable business blueprint.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold text-foreground">{column.title}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Business Builder. All rights reserved.</p>
          <p className="max-w-2xl">
            Information provided by this platform is for educational and planning purposes and
            does not constitute legal, accounting, tax, investment, or financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
