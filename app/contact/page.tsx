import type { Metadata } from "next";
import { ButtonLink, Container, PageHeader } from "@/components/ui";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "Contact", description: content.profile.availability, alternates: { canonical: "/contact" } };

export default function Contact() {
  const { profile } = content;
  return (
    <>
      <PageHeader eyebrow="Contact" title="Let's talk." lede={`${profile.availability}.`} />
      <Container className="py-12">
        <ul className="grid gap-5 sm:grid-cols-2">
          {profile.contacts.map((c) => (
            <li key={c.id} className="rounded-xl border border-line bg-elev p-6">
              <h2 className="font-semibold">{c.label}{c.preferred && <span className="ml-2 text-xs font-normal text-ok">Preferred</span>}</h2>
              <p className="mt-1 font-mono text-sm text-muted">{c.display}</p>
              <ButtonLink className="mt-5" href={c.url} variant={c.preferred ? "primary" : "secondary"}>{c.id === "linkedin" ? "Message on LinkedIn" : "View GitHub"}</ButtonLink>
            </li>
          ))}
        </ul>
        <dl className="mt-10 grid gap-6 text-sm sm:grid-cols-2">
          <div><dt className="font-mono text-xs uppercase tracking-wider text-subtle">Location</dt><dd className="mt-1">{profile.location.city}, {profile.location.region}, {profile.location.country}</dd></div>
          <div><dt className="font-mono text-xs uppercase tracking-wider text-subtle">Time zone</dt><dd className="mt-1">{profile.timezone}</dd></div>
        </dl>
        <p className="mt-10 max-w-2xl text-sm text-muted">There is no contact form on this site, so no messages are stored here. Email and phone details are shared directly on request.</p>
      </Container>
    </>
  );
}
