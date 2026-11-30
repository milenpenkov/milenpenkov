import { content, formatRange, formatYearMonth, publicEvidence, publicProjects } from "./content";

/**
 * Public retrieval corpus, chunked by meaningful headings. Only `public` content
 * is included; the visibility filter is applied here, before indexing.
 */
export interface Chunk {
  id: string;
  sourceId: string;
  title: string;
  heading: string;
  url: string;
  text: string;
  /** "employment" facts vs "portfolio" demonstrations vs general. */
  category: "profile" | "employment" | "education" | "skills" | "portfolio" | "faq";
  hash: string;
  version: string;
}

export const CORPUS_VERSION = "1";

/** FNV-1a 32-bit; stable across runtimes, used for idempotent re-indexing. */
export function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function chunk(c: Omit<Chunk, "hash" | "version">): Chunk {
  return { ...c, hash: hash(c.title + c.heading + c.text), version: CORPUS_VERSION };
}

export function buildCorpus(): Chunk[] {
  const { profile, experience, education, certifications, skills, faqs } = content;
  const out: Chunk[] = [];

  out.push(chunk({ id: "profile-summary", sourceId: "profile", title: "About Milen", heading: "Summary", url: "/about", category: "profile",
    text: `${profile.name}. Headline: ${profile.headline}. Current role: ${profile.currentTitle}. Based in ${profile.location.city}, ${profile.location.region}, ${profile.location.country}. ${profile.summary}` }));
  out.push(chunk({ id: "profile-bio", sourceId: "profile", title: "About Milen", heading: "Biography", url: "/about", category: "profile", text: profile.bio.join(" ") }));
  out.push(chunk({ id: "profile-principles", sourceId: "profile", title: "About Milen", heading: "Engineering principles", url: "/about", category: "profile",
    text: profile.principles.map((p) => `${p.title}: ${p.body}`).join(" ") }));
  out.push(chunk({ id: "profile-availability", sourceId: "profile", title: "Contact", heading: "Availability and contact", url: "/contact", category: "profile",
    text: `${profile.availability}. Time zone: ${profile.timezone}. Contact: ${profile.contacts.map((c) => `${c.label} ${c.display}`).join(", ")}. Languages: ${profile.languages.map((l) => `${l.language} (${l.level})`).join(", ")}.` }));

  for (const e of experience) {
    out.push(chunk({ id: `exp-${e.id}`, sourceId: e.evidence[0]!, title: `${e.role}, ${e.company}`, heading: formatRange(e.start, e.end), url: `/experience#${e.id}`, category: "employment",
      text: `Employment: ${e.role} at ${e.company}, ${formatRange(e.start, e.end)}, ${e.workMode}, ${e.location}, ${e.employmentType}. ${e.summary} ${e.highlights.join(" ")} Technologies used: ${e.technologies.join(", ")}.` }));
  }
  for (const e of education) {
    out.push(chunk({ id: `edu-${e.id}`, sourceId: e.evidence[0]!, title: "Education", heading: e.institution, url: "/resume#education", category: "education",
      text: `Education: ${e.degree}, ${e.field}, ${e.institution}, ${e.startYear} to ${e.endYear}.` }));
  }
  for (const c of certifications) {
    out.push(chunk({ id: `cert-${c.id}`, sourceId: c.evidence[0]!, title: "Certification", heading: c.name, url: "/resume#certifications", category: "education",
      text: `Certification: ${c.name}, issued by ${c.issuer}, ${formatYearMonth(c.issued)}.` }));
  }

  const prof = skills.filter((s) => s.context === "professional").map((s) => s.name);
  const port = skills.filter((s) => s.context === "portfolio").map((s) => s.name);
  out.push(chunk({ id: "skills-professional", sourceId: "ev-skills", title: "Skills", heading: "Professional skills", url: "/about#skills", category: "skills",
    text: `Skills used professionally (from the résumé and employment history): ${prof.join(", ")}.` }));
  out.push(chunk({ id: "skills-portfolio", sourceId: "ev-repo", title: "Skills", heading: "Demonstrated in portfolio projects", url: "/about#skills", category: "portfolio",
    text: `Technologies demonstrated in portfolio projects built for this site, not claimed as employment experience: ${port.join(", ")}.` }));

  for (const p of publicProjects) {
    const base = { sourceId: p.slug, title: p.title, url: `/projects/${p.slug}`, category: "portfolio" as const };
    const tag = p.kind === "portfolio" ? "Portfolio project (built for this site, not employment work)." : "";
    out.push(chunk({ ...base, id: `proj-${p.slug}-overview`, heading: "Overview", text: `${tag} ${p.summary} Role: ${p.role}. Status: ${p.status}. Technologies: ${p.technologies.join(", ")}.` }));
    out.push(chunk({ ...base, id: `proj-${p.slug}-problem`, heading: "Problem and constraints", text: `${p.problem} Constraints: ${p.constraints.join(" ")}` }));
    out.push(chunk({ ...base, id: `proj-${p.slug}-architecture`, heading: "Architecture", text: p.architecture }));
    out.push(chunk({ ...base, id: `proj-${p.slug}-decisions`, heading: "Key decisions", text: p.decisions.map((d) => `${d.decision} (instead of ${d.alternatives}): ${d.rationale}`).join(" ") }));
    out.push(chunk({ ...base, id: `proj-${p.slug}-results`, heading: "Results and limitations", text: `Results: ${p.results.join(" ")} Testing: ${p.testing.join(" ")} Limitations: ${p.limitations.join(" ")}` }));
  }

  for (const f of faqs.filter((f) => f.visibility === "public")) {
    out.push(chunk({ id: f.id, sourceId: f.id, title: "FAQ", heading: f.question, url: f.url, category: "faq", text: `${f.question} ${f.answer}` }));
  }

  // Defensive: only public evidence ids may be referenced.
  const allowed = new Set([...publicEvidence.map((e) => e.id), "profile", ...publicProjects.map((p) => p.slug), ...faqs.map((f) => f.id)]);
  return out.filter((c) => allowed.has(c.sourceId));
}

export const corpus = buildCorpus();
