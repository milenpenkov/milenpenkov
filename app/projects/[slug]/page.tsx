import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { ButtonLink, Container, Eyebrow, KIND_LABEL, STATUS_LABEL, Tag, TextLink } from "@/components/ui";
import { formatYearMonth, getDiagram, getEvidence, getProject, publicProjects, SITE_URL } from "@/lib/content";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return publicProjects.map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.summary, alternates: { canonical: `/projects/${p.slug}` }, openGraph: { title: p.title, description: p.summary, type: "article" } };
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-10">
      <h2 id={id} className="font-serif text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-4 text-[17px] leading-relaxed">{children}</div>
    </section>
  );
}
const List = ({ items }: { items: string[] }) => <ul className="list-disc space-y-2 pl-5 marker:text-subtle">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

export default async function ProjectPage({ params }: { params: Params }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const diagram = p.diagramId ? getDiagram(p.diagramId) : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: p.title,
    description: p.summary,
    url: `${SITE_URL}/projects/${p.slug}`,
    codeRepository: p.links.find((l) => l.url.includes("github.com"))?.url,
    programmingLanguage: p.technologies,
    author: { "@id": `${SITE_URL}/#person` },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="border-b border-line pb-10 pt-14 sm:pt-20">
        <Container>
          <Eyebrow><TextLink href="/projects" className="no-underline">Projects</TextLink> / Case study</Eyebrow>
          <h1 className="mt-3 max-w-4xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">{p.title}</h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">{p.summary}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Tag tone="accent">{KIND_LABEL[p.kind]}</Tag>
            <Tag>{STATUS_LABEL[p.status]}</Tag>
            {p.dates && <Tag>Started {formatYearMonth(p.dates.start)}</Tag>}
          </div>
          {p.kind === "portfolio" && (
            <p className="mt-5 max-w-3xl rounded-lg border border-line bg-sunk px-4 py-3 text-sm text-muted">
              This is a portfolio project built for this site to demonstrate a capability. It is not part of employment history.
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {p.links.map((l, i) => <ButtonLink key={l.url} href={l.url} variant={i === 0 ? "primary" : "secondary"}>{l.label}</ButtonLink>)}
          </div>
        </Container>
      </header>

      <Container className="grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0">
          <Section id="problem" title="Problem"><p>{p.problem}</p></Section>
          <Section id="constraints" title="Constraints"><List items={p.constraints} /></Section>
          <Section id="architecture" title="Architecture">
            <p>{p.architecture}</p>
            {diagram && <div className="mt-6"><ArchitectureDiagram diagram={diagram} /></div>}
          </Section>
          <Section id="decisions" title="Key decisions and alternatives">
            <dl className="space-y-6">
              {p.decisions.map((d) => (
                <div key={d.decision}>
                  <dt className="font-semibold">{d.decision}</dt>
                  <dd className="mt-1 text-muted"><span className="text-subtle">Instead of: </span>{d.alternatives}. {d.rationale}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section id="implementation" title="Implementation"><List items={p.implementation} /></Section>
          <Section id="testing" title="Testing"><List items={p.testing} /></Section>
          <Section id="results" title="Results"><List items={p.results} /></Section>
          <Section id="limitations" title="Known limitations"><List items={p.limitations} /></Section>
        </div>
        <aside className="hidden pt-10 lg:block">
          <div className="sticky top-24 space-y-6 text-sm">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-subtle">Role</h2>
              <p className="mt-1">{p.role}</p>
            </div>
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-subtle">Technologies</h2>
              <ul className="mt-2 flex flex-wrap gap-1.5">{p.technologies.map((t) => <li key={t}><Tag>{t}</Tag></li>)}</ul>
            </div>
            <nav aria-label="On this page">
              <h2 className="font-mono text-xs uppercase tracking-wider text-subtle">On this page</h2>
              <ul className="mt-2 space-y-1">
                {["problem", "constraints", "architecture", "decisions", "implementation", "testing", "results", "limitations"].map((s) => (
                  <li key={s}><a className="capitalize text-muted hover:text-fg" href={`#${s}`}>{s}</a></li>
                ))}
              </ul>
            </nav>
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-subtle">Evidence</h2>
              <ul className="mt-2 space-y-1">{p.evidence.map((id) => getEvidence(id)).filter(Boolean).map((e) => <li key={e!.id}>{e!.sourceUrl ? <TextLink href={e!.sourceUrl}>{e!.source}</TextLink> : e!.source}</li>)}</ul>
            </div>
          </div>
        </aside>
      </Container>
    </article>
  );
}
