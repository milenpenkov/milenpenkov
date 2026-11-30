import { content, formatRange, formatYearMonth, publicProjects } from "@/lib/content";

/**
 * ATS-oriented résumé: single column, standard headings, plain text links, no
 * icons, charts, photos or skill bars. Rendered from the same content as the site.
 * The PDF export (scripts/export-resume.mjs) prints exactly this element.
 */
function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="mb-2 border-b border-line pb-1 print:mb-1 text-[13px] font-bold uppercase tracking-[0.08em] print:text-[10.5pt]">{children}</h2>;
}

export function ResumeDocument() {
  const { profile, experience, education, certifications, skills } = content;
  const pro = skills.filter((s) => s.context === "professional");
  const groups = [...new Set(pro.map((s) => s.group))];
  const portfolio = publicProjects.filter((p) => p.kind === "portfolio");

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
        </p>
      </header>

      <section className="mt-5 print:mt-2.5" aria-labelledby="r-summary">
        <H2 id="r-summary">Summary</H2>
        <p>{profile.summary}</p>
      </section>

      <section className="mt-5 print:mt-2.5" aria-labelledby="r-experience">
        <H2 id="r-experience">Experience</H2>
        {experience.map((e) => (
          <div key={e.id} className="entry mt-3 first:mt-0 print:mt-1.5">
            <div className="flex flex-wrap justify-between gap-x-4">
              <h3 className="font-bold">{e.role}, {e.company}</h3>
              <span>{formatRange(e.start, e.end)}</span>
            </div>
            <p className="text-sm text-muted print:text-[9.5pt]">{e.location} | {e.workMode} | {e.employmentType}</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {e.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-5 print:mt-2.5" aria-labelledby="r-skills">
        <H2 id="r-skills">Skills</H2>
        <ul className="space-y-0.5">
          {groups.map((g) => (
            <li key={g}><span className="font-bold">{g}:</span> {pro.filter((s) => s.group === g).map((s) => s.name).join(", ")}</li>
          ))}
        </ul>
      </section>

      <section id="education" className="mt-5 print:mt-2.5" aria-labelledby="r-education">
        <H2 id="r-education">Education</H2>
        {education.map((e) => (
          <div key={e.id} className="entry flex flex-wrap justify-between gap-x-4">
            <span><span className="font-bold">{e.degree}, {e.field}</span>, {e.institution}</span>
            <span>{e.startYear} – {e.endYear}</span>
          </div>
        ))}
      </section>

      <section id="certifications" className="mt-5 print:mt-2.5" aria-labelledby="r-certs">
        <H2 id="r-certs">Certifications</H2>
        {certifications.map((c) => (
          <div key={c.id} className="entry flex flex-wrap justify-between gap-x-4">
            <span><span className="font-bold">{c.name}</span>, {c.issuer}</span>
            <span>{formatYearMonth(c.issued)}</span>
          </div>
        ))}
      </section>

      <section className="mt-5 print:mt-2.5" aria-labelledby="r-projects">
        <H2 id="r-projects">Selected Projects</H2>
        <p className="text-sm text-muted print:text-[9.5pt]">Portfolio projects (2026), open source at github.com/milenpenkov/milenpenkov</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {portfolio.map((p) => (
            <li key={p.slug}><span className="font-bold">{p.title}</span>: {p.technologies.slice(0, 4).join(", ")}.</li>
          ))}
        </ul>
      </section>

      <section className="mt-5 print:mt-2.5" aria-labelledby="r-languages">
        <H2 id="r-languages">Languages</H2>
        <p>{profile.languages.map((l) => `${l.language} (${l.level.toLowerCase()})`).join(", ")}</p>
      </section>
    </article>
  );
}
