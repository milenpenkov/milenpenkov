import type { Metadata } from "next";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { Container, PageHeader, SectionHeading, TextLink } from "@/components/ui";
import { content, formatYearMonth, getEvidence } from "@/lib/content";

export const metadata: Metadata = { title: "Experience", description: "Employment history, education and certification.", alternates: { canonical: "/experience" } };

export default function ExperiencePage() {
  const sources = [...new Set(content.experience.flatMap((e) => e.evidence))].map((id) => getEvidence(id)!);
  return (
    <>
      <PageHeader eyebrow="Experience" title="Where I've worked" lede="Reverse-chronological employment history. Portfolio projects are listed separately on the projects page." />
      <Container className="grid gap-14 py-14 lg:grid-cols-[2fr_1fr]">
        <ExperienceTimeline headingLevel="h2" />
        <aside className="space-y-8 text-sm">
          <section aria-labelledby="edu">
            <h2 id="edu" className="font-mono text-xs uppercase tracking-wider text-subtle">Education</h2>
            {content.education.map((e) => (
              <div key={e.id} className="mt-3">
                <p className="font-medium">{e.degree}, {e.field}</p>
                <p className="text-muted">{e.institution}</p>
                <p className="font-mono text-xs text-subtle">{e.startYear} – {e.endYear}</p>
              </div>
            ))}
          </section>
          <section aria-labelledby="cert">
            <h2 id="cert" className="font-mono text-xs uppercase tracking-wider text-subtle">Certification</h2>
            {content.certifications.map((c) => (
              <div key={c.id} className="mt-3">
                <p className="font-medium">{c.name}</p>
                <p className="text-muted">{c.issuer}</p>
                <p className="font-mono text-xs text-subtle">Issued {formatYearMonth(c.issued)}</p>
              </div>
            ))}
          </section>
        </aside>
      </Container>
      <section aria-labelledby="ev" className="border-t border-line py-12">
        <Container>
          <SectionHeading id="ev" eyebrow="Evidence" title="Sources" />
          <ul className="space-y-2 text-sm text-muted">
            {sources.map((s) => (
              <li key={s.id}>{s.claim} <span className="text-subtle">Source: {s.sourceUrl ? <TextLink href={s.sourceUrl}>{s.source}</TextLink> : s.source}.</span></li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
