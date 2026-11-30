import { z } from "zod";
import { certifications, education, evidence, experience, skills } from "@/content/career";
import { profile } from "@/content/profile";
import { diagrams, faqs, projects } from "@/content/projects";
import * as S from "./schemas";

/**
 * Parses all content once at module load. Invalid content throws, which fails
 * `next build`, `npm test` and `npm run content:validate`.
 */
function parse() {
  const data = {
    profile: S.Profile.parse(profile),
    experience: z.array(S.Experience).parse(experience),
    education: z.array(S.Education).parse(education),
    certifications: z.array(S.Certification).parse(certifications),
    skills: z.array(S.Skill).parse(skills),
    projects: z.array(S.Project).parse(projects),
    diagrams: z.array(S.Diagram).parse(diagrams),
    evidence: z.array(S.Evidence).parse(evidence),
    faqs: z.array(S.FAQ).parse(faqs),
  };
  assertIntegrity(data);
  return data;
}

export type Content = ReturnType<typeof parse>;

/** Cross-reference checks the schemas alone cannot express. */
export function assertIntegrity(c: Omit<Content, never>) {
  const errors: string[] = [];
  const ev = new Set(c.evidence.map((e) => e.id));
  const exp = new Set(c.experience.map((e) => e.id));
  const slugs = new Set(c.projects.map((p) => p.slug));
  const dia = new Set(c.diagrams.map((d) => d.id));
  const refs = (owner: string, ids: readonly string[]) =>
    ids.forEach((id) => { if (!ev.has(id)) errors.push(`${owner}: unknown evidence ${id}`); });

  refs("profile", c.profile.evidence);
  c.experience.forEach((e) => refs(`experience ${e.id}`, e.evidence));
  c.education.forEach((e) => refs(`education ${e.id}`, e.evidence));
  c.certifications.forEach((e) => refs(`certification ${e.id}`, e.evidence));
  c.projects.forEach((p) => {
    refs(`project ${p.slug}`, p.evidence);
    if (p.diagramId && !dia.has(p.diagramId)) errors.push(`project ${p.slug}: unknown diagram ${p.diagramId}`);
  });
  c.skills.forEach((s) => {
    refs(`skill ${s.name}`, s.evidence);
    s.experienceIds.forEach((id) => { if (!exp.has(id)) errors.push(`skill ${s.name}: unknown experience ${id}`); });
    s.projectSlugs.forEach((id) => { if (!slugs.has(id)) errors.push(`skill ${s.name}: unknown project ${id}`); });
    if (s.context === "professional" && s.evidence.length === 0) errors.push(`skill ${s.name}: professional skill needs evidence`);
    if (s.context === "portfolio" && s.experienceIds.length > 0) errors.push(`skill ${s.name}: portfolio skill must not claim employment`);
  });
  c.diagrams.forEach((d) => {
    const n = new Set(d.nodes.map((x) => x.id));
    d.edges.forEach((e) => { if (!n.has(e.from) || !n.has(e.to)) errors.push(`diagram ${d.id}: dangling edge ${e.from}->${e.to}`); });
  });
  if (new Set(c.projects.map((p) => p.slug)).size !== c.projects.length) errors.push("duplicate project slug");

  const placeholder = /\b(TODO|TBD|lorem ipsum|PLACEHOLDER)\b/i;
  const scan = (v: unknown, path: string): void => {
    if (typeof v === "string") { if (placeholder.test(v)) errors.push(`placeholder text at ${path}`); }
    else if (Array.isArray(v)) v.forEach((x, i) => scan(x, `${path}[${i}]`));
    else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => scan(x, `${path}.${k}`));
  };
  scan(c, "content");

  if (errors.length) throw new Error(`Content integrity check failed:\n- ${errors.join("\n- ")}`);
}

export const content = parse();

/** Public-only views. Everything user-facing goes through these. */
export const publicProjects = content.projects.filter((p) => p.visibility === "public");
export const publicEvidence = content.evidence.filter((e) => e.visibility === "public");

export function getProject(slug: string) {
  return publicProjects.find((p) => p.slug === slug);
}
export function getDiagram(id: string) {
  return content.diagrams.find((d) => d.id === id);
}
export function getEvidence(id: string) {
  return publicEvidence.find((e) => e.id === id);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function formatYearMonth(ym: string | null) {
  if (!ym) return "Present";
  const [y, m] = ym.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}
export function formatRange(start: string, end: string | null) {
  return `${formatYearMonth(start)} – ${formatYearMonth(end)}`;
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://milenpenkov.vercel.app").replace(/\/$/, "");

/** Bumped by hand when the approved résumé content changes. */
export const RESUME_VERSION = "2026-11";
export const resumePdfName = `Milen-Penkov-Resume-${RESUME_VERSION}.pdf`;
