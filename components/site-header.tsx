import Link from "next/link";
import { content } from "@/lib/content";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";
import { Container } from "./ui";

export const NAV = [
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/about", label: "About" },
  { href: "/lab", label: "Lab" },
  { href: "/assistant", label: "Assistant" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <Container className="flex h-16 items-center gap-2">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-2.5 font-medium">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-md bg-fg font-serif text-sm font-semibold text-bg">MP</span>
          <span className="sr-only sm:not-sr-only">{content.profile.name}</span>
        </Link>
        <nav aria-label="Primary" className="hidden lg:block">
          <NavLinks items={NAV} />
        </nav>
        <Link href="/resume" className="ml-2 hidden min-h-11 items-center rounded-lg bg-accent px-3.5 text-sm font-medium text-accent-fg hover:opacity-90 sm:inline-flex">Résumé</Link>
        <ThemeToggle />
        {/* Works without JavaScript: native disclosure element. */}
        <details className="group relative lg:hidden">
          <summary className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-lg text-muted hover:bg-sunk [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Menu</span>
            <svg viewBox="0 0 24 24" className="size-5 group-open:hidden" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            <svg viewBox="0 0 24 24" className="hidden size-5 group-open:block" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </summary>
          <nav aria-label="Mobile" className="absolute right-0 top-12 w-60 rounded-xl border border-line bg-elev p-2 shadow-lg">
            <ul>
              {[...NAV, { href: "/resume", label: "Résumé" }].map((n) => (
                <li key={n.href}><Link href={n.href} className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-sunk">{n.label}</Link></li>
              ))}
            </ul>
          </nav>
        </details>
      </Container>
    </header>
  );
}
