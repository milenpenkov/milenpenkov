import Link from "next/link";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { ProjectCard } from "@/components/project-card";
import { ButtonLink, Container, Eyebrow, SectionHeading, TextLink } from "@/components/ui";
import { content, getDiagram, publicProjects, resumePdfName } from "@/lib/content";

const CAPABILITIES = [
  { title: "Full-stack product delivery", body: "React and TypeScript front ends backed by Node.js and Python services, from technical design to production rollout." },
  { title: "Cloud & engineering quality", body: "Services on AWS and GCP, with code reviews, automated testing and CI/CD as everyday habits." },
  { title: "AI-powered features", body: "Integrating AI capabilities and automation into product workflows, with guardrails and evaluation." },
  { title: "Technical leadership", body: "Mentoring engineers and working with product and stakeholders across time zones in a fully remote team." },
];

export default function Home() {
  const { profile, experience } = content;
  const current = experience.find((e) => !e.end);
  return (
    <>
      <section className="border-b border-line">
        <Container className="grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-elev px-3 py-1 text-xs text-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-ok" />
              {profile.availability}
            </p>
            <h1 className="mt-6 font-serif text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">{profile.name}</h1>
            <p className="mt-4 text-xl font-medium text-fg sm:text-2xl">{profile.headline}</p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              I design and ship scalable, reliable full-stack products with React, TypeScript, Node.js and Python on AWS and GCP, and help teams move fast without breaking things.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/projects">View projects</ButtonLink>
              <ButtonLink href={`/${resumePdfName}`} variant="secondary" download prefetch={false}>Download résumé (PDF)</ButtonLink>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line text-sm">
            {[
              ["Current role", current ? `${current.role}, ${current.company}` : profile.currentTitle],
              ["Experience", "6+ years, since 2020"],
              ["Based in", `${profile.location.city}, ${profile.location.country}`],
              ["Works", "Remote · EU & US overlap"],
            ].map(([k, v]) => (
              <div key={k} className="bg-elev p-4">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-subtle">{k}</dt>
                <dd className="mt-1 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section aria-labelledby="summary" className="py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <Eyebrow>Summary</Eyebrow>
            <h2 id="summary" className="mt-2 font-serif text-3xl font-semibold tracking-tight">Engineer who owns outcomes, not just tickets.</h2>
          </div>
          <div className="prose-body text-lg text-muted">
            <p>{profile.summary}</p>
            <p className="mt-4"><TextLink href="/about">More about me</TextLink></p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="selected" className="border-t border-line bg-sunk/60 py-16 sm:py-20">
        <Container>
          <SectionHeading id="selected" eyebrow="Selected work" title="Portfolio projects" action={<TextLink href="/projects">All projects</TextLink>} />
          <p className="-mt-4 mb-8 max-w-2xl text-muted">Built for this site and open source. They demonstrate AI, backend, systems and graphics engineering with real tests and measurements; they are not employment history.</p>
          <div className="grid gap-5 md:grid-cols-2">
            {publicProjects.map((p) => <ProjectCard key={p.slug} project={p} />)}
          </div>
        </Container>
      </section>

      <section aria-labelledby="capabilities" className="py-16 sm:py-20">
        <Container>
          <SectionHeading id="capabilities" eyebrow="Capabilities" title="Where I add the most value" />
          <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
            {CAPABILITIES.map((c) => (
              <li key={c.title} className="bg-bg p-6">
                <h3 className="font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm text-muted">{c.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="exp-preview" className="border-t border-line py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <SectionHeading id="exp-preview" eyebrow="Experience" title="Where I've worked" />
            <TextLink href="/experience">Full experience</TextLink>
          </div>
          <ExperienceTimeline detailed={false} />
        </Container>
      </section>

      <section aria-labelledby="how-built" className="border-t border-line py-16 sm:py-20">
        <Container>
          <SectionHeading id="how-built" eyebrow="Under the hood" title="How this site is built" action={<TextLink href="/lab">Engineering lab</TextLink>} />
          <ArchitectureDiagram diagram={getDiagram("site")!} />
        </Container>
      </section>

      <section aria-labelledby="cta" className="py-16">
        <Container>
          <div className="rounded-2xl border border-line bg-elev p-8 sm:p-12">
            <h2 id="cta" className="font-serif text-3xl font-semibold tracking-tight">Let&apos;s build something together.</h2>
            <p className="mt-3 max-w-xl text-muted">I&apos;m open to Lead and Senior Software Engineer roles, remote or hybrid. The fastest way to reach me is LinkedIn.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={profile.contacts.find((c) => c.preferred)!.url}>Message me on LinkedIn</ButtonLink>
              <ButtonLink href="/contact" variant="secondary">Other ways to connect</ButtonLink>
            </div>
            <p className="mt-6 text-sm text-muted">Prefer to ask questions first? <Link className="text-accent-text underline" href="/assistant" prefetch={false}>Ask the portfolio assistant</Link>.</p>
          </div>
        </Container>
      </section>
    </>
  );
}
