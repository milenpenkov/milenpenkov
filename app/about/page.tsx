import type { Metadata } from "next";
import { SkillGroups } from "@/components/skill-groups";
import { Container, PageHeader, SectionHeading } from "@/components/ui";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "About", description: content.profile.bio[0], alternates: { canonical: "/about" } };

export default function About() {
  const { profile } = content;
  return (
    <>
      <PageHeader eyebrow="About" title="Engineer who owns outcomes, not just tickets." lede={profile.currentTitle + " · " + `${profile.location.city}, ${profile.location.country}`} />
      <Container className="grid gap-14 py-14 lg:grid-cols-[2fr_1fr]">
        <div className="prose-body max-w-2xl text-lg leading-relaxed">
          {profile.bio.map((p) => <p key={p}>{p}</p>)}
        </div>
        <aside className="space-y-6 text-sm">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-wider text-subtle">Languages</h2>
            <ul className="mt-2 space-y-1">{profile.languages.map((l) => <li key={l.language}>{l.language} · <span className="text-muted">{l.level}</span></li>)}</ul>
          </div>
          <div>
            <h2 className="font-mono text-xs uppercase tracking-wider text-subtle">Time zone</h2>
            <p className="mt-2">{profile.timezone}</p>
          </div>
          <div>
            <h2 className="font-mono text-xs uppercase tracking-wider text-subtle">Learning now</h2>
            <p className="mt-2 text-muted">Grounded AI assistants, the Model Context Protocol, WebGPU and Rust/WebAssembly, explored through the projects in the <a className="text-accent-text underline" href="/lab">lab</a>.</p>
          </div>
        </aside>
      </Container>

      <section aria-labelledby="principles" className="border-t border-line py-14">
        <Container>
          <SectionHeading id="principles" eyebrow="Principles" title="How I work" />
          <ul className="grid gap-6 sm:grid-cols-3">
            {profile.principles.map((p) => (
              <li key={p.title} className="border-t-2 border-fg pt-4">
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm text-muted">{p.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="skills" aria-labelledby="skills-h" className="scroll-mt-20 border-t border-line py-14">
        <Container>
          <SectionHeading id="skills-h" eyebrow="Skills" title="Skills and where they come from" />
          <SkillGroups />
        </Container>
      </section>
    </>
  );
}
