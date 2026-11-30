import { content, formatRange, formatYearMonth, publicProjects, SITE_URL } from "@/lib/content";

/**
 * ATS-oriented, role-neutral résumé: single column, standard headings, plain text links,
 * no icons, charts, photos or skill bars. One document for frontend, backend, AI and
 * full-stack applications: skills are grouped by role area near the top, and skills that
 * are only demonstrated in projects are labelled as such. Rendered from the same content
 * as the site; the PDF export (scripts/export-resume.mjs) prints exactly this element.
 */

/** Résumé skill rows, in the order recruiters for each role type look for them. */
export const RESUME_SKILL_ROWS = [
  { label: "Frontend", groups: ["Frontend"] },
  { label: "Backend", groups: ["Backend"] },
  { label: "AI & LLM", groups: ["AI & ML"] },
  { label: "Cloud & DevOps", groups: ["Cloud & DevOps"] },
  { label: "Engineering practices", groups: ["Practices"] },
  { label: "Systems & graphics", groups: ["Systems & Graphics"] },
] as const;

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="mb-2 border-b border-line pb-1 print:mb-1 text-[13px] font-bold uppercase tracking-[0.08em] print:text-[10.5pt]">{children}</h2>;
}

export function ResumeDocument() {
  const { profile, experience, education, certifications, skills } = content;
  // Broadest evidence first: the site itself (frontend/full-stack), then AI, systems, graphics.
  const ORDER = ["portfolio-site", "portfolio-assistant", "local-ai-search", "wasm-benchmark", "webgpu-architecture"];
  const rank = (slug: string) => (ORDER.indexOf(slug) + 1 || 99);
  const portfolio = publicProjects.filter((p) => p.kind === "portfolio").sort((a, b) => rank(a.slug) - rank(b.slug));
  const rows = RESUME_SKILL_ROWS.map((r) => {
    const inRow = skills.filter((s) => (r.groups as readonly string[]).includes(s.group));
    return {
      label: r.label,
      pro: inRow.filter((s) => s.context === "professional").map((s) => s.name),
      proj: inRow.filter((s) => s.context === "portfolio").map((s) => s.name),
    };
  }).filter((r) => r.pro.length || r.proj.length);

  return (
    <article className="resume-doc mx-auto max-w-[8.5in] bg-elev px-6 py-8 text-[15px] leading-normal text-fg shadow-sm ring-1 ring-line sm:px-12 sm:py-12 print:max-w-none print:p-0 print:text-[9.5pt] print:leading-snug print:shadow-none print:ring-0" aria-label="Résumé">
      <header>
        <h1 className="text-3xl font-bold tracking-tight print:text-[20pt]">{profile.name}</h1>
        <p className="mt-0.5 text-lg font-medium print:text-[12pt]">{profile.headline}</p>
        <p className="mt-1 text-sm text-muted print:text-[9.5pt]">
          {profile.location.city}, {profile.location.region}, {profile.location.country}
          {profile.contacts.map((c) => (
            <span key={c.id}> | <a href={c.url}>{c.display}</a></span>
          ))}
          {" | "}<a href={SITE_URL}>{SITE_URL.replace("https://", "")}</a>
        </p>
      </header>

      <section className="mt-5 print:mt-2" aria-labelledby="r-summary">
        <H2 id="r-summary">Summary</H2>
        <p>{profile.summary}</p>
      </section>

      <section className="mt-5 print:mt-2" aria-labelledby="r-skills">
        <H2 id="r-skills">Skills</H2>
        <ul className="space-y-0.5">
          {rows.map((r) => (
            <li key={r.label}>
              <span className="font-bold">{r.label}:</span>{" "}
              {r.pro.join(", ")}
              {r.proj.length > 0 && <>{r.pro.length > 0 && "; "}<span className="italic">projects:</span> {r.proj.join(", ")}</>}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-5 print:mt-2" aria-labelledby="r-experience">
        <H2 id="r-experience">Experience</H2>
        {experience.map((e) => (
          <div key={e.id} className="entry mt-3 first:mt-0 print:mt-1.5">
            <div className="flex flex-wrap justify-between gap-x-4">
              <h3 className="font-bold">{e.role}, {e.company}</h3>
              <span>{formatRange(e.start, e.end)}</span>
            </div>
            <p className="text-sm text-muted print:text-[9.5pt]">{e.location} | {e.workMode} | {e.employmentType} | {e.technologies.join(", ")}</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {e.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-5 print:mt-2" aria-labelledby="r-projects">
        <H2 id="r-projects">Selected Projects (open source, 2026)</H2>
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {portfolio.map((p) => (
            <li key={p.slug}>
              <span className="font-bold">{p.title}</span> ({p.domains.join(", ")}): {p.resumeLine}
            </li>
          ))}
        </ul>
      </section>

      <section id="education" className="mt-5 print:mt-2" aria-labelledby="r-education">
        <H2 id="r-education">Education, Certifications &amp; Languages</H2>
        {education.map((e) => (
          <div key={e.id} className="entry flex flex-wrap justify-between gap-x-4">
            <span><span className="font-bold">{e.degree}, {e.field}</span>, {e.institution}</span>
            <span>{e.startYear} – {e.endYear}</span>
          </div>
        ))}
        <div id="certifications">
          {certifications.map((c) => (
            <div key={c.id} className="entry flex flex-wrap justify-between gap-x-4">
              <span><span className="font-bold">{c.name}</span>, {c.issuer}</span>
              <span>{formatYearMonth(c.issued)}</span>
            </div>
          ))}
        </div>
        <p className="entry"><span className="font-bold">Languages:</span> {profile.languages.map((l) => `${l.language} (${l.level.toLowerCase()})`).join(", ")}</p>
      </section>
    </article>
  );
}
