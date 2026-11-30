import { z } from "zod";

/**
 * Content schemas: the single source of truth for the site, the résumé, the
 * assistant corpus and the MCP tools. Every public fact must validate here.
 */

export const Visibility = z.enum(["public", "private"]);
export type Visibility = z.infer<typeof Visibility>;

const safeUrl = z
  .string()
  .refine((v) => v.startsWith("/") || /^https:\/\//.test(v), "URL must be https:// or site-relative");

/** Month precision dates: "2022-07". */
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use YYYY-MM");

export const ContactLink = z.object({
  id: z.string(),
  label: z.string(),
  url: safeUrl,
  display: z.string(),
  preferred: z.boolean().default(false),
});
export type ContactLink = z.infer<typeof ContactLink>;

export const Evidence = z.object({
  id: z.string().regex(/^ev-[a-z0-9-]+$/),
  claim: z.string().min(5),
  /** Public URL, or a description of an approved internal record. */
  source: z.string(),
  sourceUrl: safeUrl.optional(),
  visibility: Visibility,
  reviewed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type Evidence = z.infer<typeof Evidence>;

export const Profile = z.object({
  name: z.string(),
  headline: z.string(),
  currentTitle: z.string(),
  location: z.object({ city: z.string(), region: z.string(), country: z.string(), countryCode: z.string().length(2) }),
  timezone: z.string(),
  availability: z.string(),
  summary: z.string().max(600),
  bio: z.array(z.string()).min(1),
  principles: z.array(z.object({ title: z.string(), body: z.string() })),
  languages: z.array(z.object({ language: z.string(), level: z.string() })),
  contacts: z.array(ContactLink).min(1),
  evidence: z.array(z.string()),
});
export type Profile = z.infer<typeof Profile>;

export const Experience = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  start: yearMonth,
  end: yearMonth.nullable(),
  location: z.string(),
  workMode: z.enum(["Remote", "Hybrid", "On-site"]),
  employmentType: z.string(),
  summary: z.string(),
  highlights: z.array(z.string()).min(1),
  technologies: z.array(z.string()),
  evidence: z.array(z.string()).min(1),
});
export type Experience = z.infer<typeof Experience>;

export const Education = z.object({
  id: z.string(),
  institution: z.string(),
  degree: z.string(),
  field: z.string(),
  startYear: z.number().int(),
  endYear: z.number().int(),
  evidence: z.array(z.string()).min(1),
});
export type Education = z.infer<typeof Education>;

export const Certification = z.object({
  id: z.string(),
  name: z.string(),
  issuer: z.string(),
  issued: yearMonth,
  evidence: z.array(z.string()).min(1),
});
export type Certification = z.infer<typeof Certification>;

/**
 * `professional`: used in employment (backed by experience evidence).
 * `portfolio`: demonstrated in a project in this repository; not a claim of prior employment use.
 */
export const SkillContext = z.enum(["professional", "portfolio"]);

export const Skill = z.object({
  name: z.string(),
  group: z.enum(["Frontend", "Backend", "Cloud & DevOps", "Practices", "AI & ML", "Systems & Graphics"]),
  context: SkillContext,
  experienceIds: z.array(z.string()).default([]),
  projectSlugs: z.array(z.string()).default([]),
  evidence: z.array(z.string()).default([]),
});
export type Skill = z.infer<typeof Skill>;

export const ProjectStatus = z.enum(["live", "in-progress", "experimental", "archived"]);

export const Diagram = z.object({
  id: z.string(),
  title: z.string(),
  nodes: z.array(z.object({ id: z.string(), label: z.string(), layer: z.enum(["client", "edge", "server", "data", "external"]) })),
  edges: z.array(z.object({ from: z.string(), to: z.string(), label: z.string() })),
  summary: z.string(),
});
export type Diagram = z.infer<typeof Diagram>;

export const Project = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  summary: z.string().max(280),
  /** One line for the résumé's Selected Projects section: what the project proves. */
  resumeLine: z.string().max(170),
  status: ProjectStatus,
  kind: z.enum(["portfolio", "professional", "personal"]),
  dates: z.object({ start: yearMonth, end: yearMonth.nullable() }).optional(),
  role: z.string(),
  domains: z.array(z.enum(["AI", "Frontend", "Backend", "Systems", "Graphics", "DevOps"])),
  problem: z.string(),
  constraints: z.array(z.string()),
  architecture: z.string(),
  diagramId: z.string().optional(),
  decisions: z.array(z.object({ decision: z.string(), alternatives: z.string(), rationale: z.string() })),
  implementation: z.array(z.string()),
  testing: z.array(z.string()),
  results: z.array(z.string()),
  limitations: z.array(z.string()),
  technologies: z.array(z.string()),
  links: z.array(z.object({ label: z.string(), url: safeUrl })),
  visibility: Visibility,
  evidence: z.array(z.string()),
});
export type Project = z.infer<typeof Project>;

export const FAQ = z.object({ id: z.string(), question: z.string(), answer: z.string(), url: safeUrl, visibility: Visibility });
export type FAQ = z.infer<typeof FAQ>;
