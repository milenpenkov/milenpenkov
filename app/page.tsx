import Link from "next/link";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { ProjectCard } from "@/components/project-card";
import { ButtonLink, Container, Eyebrow, SectionHeading, TextLink } from "@/components/ui";
import { content, getDiagram, publicProjects, resumePdfName } from "@/lib/content";

/** One card per role type. "work" is employment; "projects" is open-source evidence on this site. */
const CAPABILITIES = [
  {
    title: "Frontend",
    work: "React and TypeScript applications at Novatekra and, for international customers, at Accedia; refactoring and reusable components for performance and maintainability.",
    projects: "This site: zero axe violations on 14 routes, Lighthouse accessibility 100, and core pages that work without JavaScript.",
    href: "/projects/portfolio-site",
    tags: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Accessibility"],
  },
  {
    title: "Backend",
    work: "Node.js and Python services deployed on AWS and GCP at Novatekra; REST APIs and Node.js backend services on Google Cloud at Accedia.",
    projects: "Validated, rate-limited streaming API and a read-only MCP server sharing one service layer.",
    href: "/projects/portfolio-assistant",
    tags: ["Node.js", "Python", "REST APIs", "AWS", "GCP"],
  },
  {
    title: "AI engineering",
    work: "Integrating AI-powered capabilities and automation into product workflows at Novatekra.",
    projects: "RAG assistant with tool calling and a 45-question evaluation suite; on-device semantic search with Transformers.js.",
    href: "/projects/portfolio-assistant",
    tags: ["RAG", "LLM tool calling", "MCP", "Vercel AI SDK", "Transformers.js"],
  },
  {
    title: "Full-stack delivery",
    work: "Owning features end to end, from technical design to production rollout; code reviews, automated testing, CI/CD and mentoring.",
    projects: "Rust/WebAssembly and WebGPU demos, CI with lint, type checks, unit, end-to-end and accessibility tests.",
    href: "/projects",
    tags: ["System design", "CI/CD", "Testing", "Rust", "WebAssembly"],
  },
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
              I design and ship scalable, reliable products across the stack: React and TypeScript interfaces, Node.js and Python services on AWS and GCP, and AI features that are grounded and measurable.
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

      <section aria-labelledby="capabilities" className="border-t border-line py-16 sm:py-20">
        <Container>
          <SectionHeading id="capabilities" eyebrow="Capabilities" title="Frontend, backend, AI and full-stack" />
          <p className="-mt-4 mb-8 max-w-2xl text-muted">For each area: what I&apos;ve done at work, and open-source evidence on this site you can inspect.</p>
          <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
            {CAPABILITIES.map((c) => (
              <li key={c.title} className="flex flex-col bg-bg p-6">
                <h3 className="font-serif text-xl font-semibold">{c.title}</h3>
                <dl className="mt-3 flex-1 space-y-3 text-sm">
                  <div><dt className="font-mono text-[11px] uppercase tracking-wider text-subtle">At work</dt><dd className="mt-0.5 text-muted">{c.work}</dd></div>
                  <div><dt className="font-mono text-[11px] uppercase tracking-wider text-subtle">In projects</dt><dd className="mt-0.5 text-muted">{c.projects}</dd></div>
                </dl>
                <p className="mt-4 font-mono text-xs text-subtle">{c.tags.join(" · ")}</p>
                <TextLink href={c.href} className="mt-3 text-sm">See the evidence<span className="sr-only"> for {c.title}</span></TextLink>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="selected" className="border-t border-line bg-sunk/60 py-16 sm:py-20">
        <Container>
          <SectionHeading id="selected" eyebrow="Selected work" title="Portfolio projects" action={<TextLink href="/projects">All projects</TextLink>} />
          <p className="-mt-4 mb-8 max-w-2xl text-muted">Built for this site and open source. They cover frontend, backend, AI, systems and graphics work with real tests and measurements; they are not employment history.</p>
          <div className="grid gap-5 md:grid-cols-2">
            {publicProjects.map((p) => <ProjectCard key={p.slug} project={p} />)}
          </div>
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
            <p className="mt-3 max-w-xl text-muted">I&apos;m open to frontend, backend, full-stack and AI engineering roles, remote or hybrid. The fastest way to reach me is LinkedIn.</p>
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
