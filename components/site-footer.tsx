import Link from "next/link";
import { content } from "@/lib/content";
import { Container } from "./ui";

export function SiteFooter() {
  const { profile } = content;
  return (
    <footer className="no-print mt-24 border-t border-line py-10 text-sm text-muted">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 {profile.name} · {profile.location.city}, {profile.location.country}</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {profile.contacts.map((c) => (
            <li key={c.id}><a className="inline-flex min-h-6 hover:text-fg" href={c.url} target="_blank" rel="noopener noreferrer">{c.label}<span className="sr-only"> (opens in a new tab)</span></a></li>
          ))}
          <li><Link className="hover:text-fg" href="/resume">Résumé</Link></li>
          <li><Link className="hover:text-fg" href="/privacy">Privacy</Link></li>
          <li><a className="hover:text-fg" href="https://github.com/milenpenkov/milenpenkov" target="_blank" rel="noopener noreferrer">Source<span className="sr-only"> (opens in a new tab)</span></a></li>
        </ul>
      </Container>
    </footer>
  );
}
