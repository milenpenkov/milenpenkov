import { z } from "zod";
import { content, formatRange, formatYearMonth, getProject, publicEvidence, publicProjects, resumePdfName, RESUME_VERSION, SITE_URL } from "./content";
import { index } from "./search";

/**
 * Read-only portfolio service. The website, the assistant's tools and the MCP
 * server all call these functions, so facts are never duplicated. Every input is
 * validated and every output is bounded.
 */

export const ProjectFilter = z.object({
  domain: z.enum(["AI", "Frontend", "Backend", "Systems", "Graphics", "DevOps"]).optional(),
  technology: z.string().max(60).optional(),
  status: z.enum(["live", "in-progress", "experimental", "archived"]).optional(),
  limit: z.number().int().min(1).max(20).default(10),
});
export const Slug = z.string().regex(/^[a-z0-9-]{1,80}$/);
export const Query = z.string().trim().min(1).max(200);

const abs = (url: string) => (url.startsWith("/") ? `${SITE_URL}${url}` : url);
const evidenceRefs = (ids: readonly string[]) =>
  ids.flatMap((id) => publicEvidence.filter((e) => e.id === id)).map((e) => ({ id: e.id, claim: e.claim, source: e.source, url: e.sourceUrl ?? null }));

export function getProfile() {
  const p = content.profile;
  return {
    name: p.name,
    headline: p.headline,
    currentTitle: p.currentTitle,
    location: `${p.location.city}, ${p.location.region}, ${p.location.country}`,
    timezone: p.timezone,
    availability: p.availability,
    summary: p.summary,
    bio: p.bio,
    languages: p.languages,
    contacts: p.contacts.map((c) => ({ label: c.label, url: c.url })),
    url: abs("/about"),
    sources: evidenceRefs(p.evidence),
  };
}

export function listProjects(input: z.input<typeof ProjectFilter> = {}) {
  const f = ProjectFilter.parse(input);
  const tech = f.technology?.toLowerCase();
  return publicProjects
    .filter((p) => (!f.domain || p.domains.includes(f.domain)) && (!f.status || p.status === f.status) && (!tech || p.technologies.some((t) => t.toLowerCase().includes(tech))))
    .slice(0, f.limit)
    .map((p) => ({ slug: p.slug, title: p.title, summary: p.summary, kind: p.kind, status: p.status, domains: p.domains, technologies: p.technologies, url: abs(`/projects/${p.slug}`) }));
}

export function getProjectDetail(slug: string) {
  const p = getProject(Slug.parse(slug));
  if (!p) return null;
  const { visibility: _v, evidence, ...rest } = p;
  return { ...rest, url: abs(`/projects/${p.slug}`), note: p.kind === "portfolio" ? "Portfolio project built for this site; not employment work." : undefined, sources: evidenceRefs(evidence) };
}

export function searchExperience(query: string, limit = 5) {
  const q = Query.parse(query);
  const n = z.number().int().min(1).max(10).parse(limit);
  const hits = index.search(q, n, (c) => c.category === "employment" || c.category === "education");
  const ids = new Set(hits.map((h) => h.chunk.id));
  const all = content.experience.filter((e) => ids.has(`exp-${e.id}`));
  return {
    query: q,
    results: all.map((e) => ({
      id: e.id, role: e.role, company: e.company, dates: formatRange(e.start, e.end), location: `${e.location} (${e.workMode})`,
      highlights: e.highlights, technologies: e.technologies, url: abs(`/experience#${e.id}`), sources: evidenceRefs(e.evidence),
    })),
    education: hits.filter((h) => h.chunk.category === "education").map((h) => ({ text: h.chunk.text, url: abs(h.chunk.url) })),
  };
}

export function getSkillEvidence(skill: string) {
  const q = Query.parse(skill).toLowerCase();
  const matches = content.skills.filter((s) => s.name.toLowerCase().includes(q) || q.includes(s.name.toLowerCase()));
  return {
    skill,
    found: matches.length > 0,
    matches: matches.slice(0, 5).map((s) => ({
      name: s.name,
      context: s.context,
      meaning: s.context === "professional" ? "Used professionally according to the résumé." : "Demonstrated in a portfolio project; not claimed as employment experience.",
      experience: s.experienceIds.flatMap((id) => content.experience.filter((e) => e.id === id)).map((e) => ({ role: e.role, company: e.company, dates: formatRange(e.start, e.end), url: abs(`/experience#${e.id}`) })),
      projects: s.projectSlugs.flatMap((slug) => publicProjects.filter((p) => p.slug === slug)).map((p) => ({ title: p.title, url: abs(`/projects/${p.slug}`) })),
      sources: evidenceRefs(s.evidence),
    })),
  };
}

export function getResume(format: "html" | "pdf" | "any" = "any") {
  return {
    version: RESUME_VERSION,
    html: format === "pdf" ? undefined : abs("/resume"),
    pdf: format === "html" ? undefined : abs(`/${resumePdfName}`),
    education: content.education.map((e) => `${e.degree}, ${e.field}, ${e.institution} (${e.startYear}–${e.endYear})`),
    certifications: content.certifications.map((c) => `${c.name}, ${c.issuer} (${formatYearMonth(c.issued)})`),
  };
}

export function searchPortfolio(query: string, limit = 5) {
  const q = Query.parse(query);
  return index.search(q, limit).map((r) => ({ id: r.chunk.id, title: r.chunk.title, heading: r.chunk.heading, text: r.chunk.text, url: abs(r.chunk.url), category: r.chunk.category, score: Number(r.score.toFixed(3)) }));
}
