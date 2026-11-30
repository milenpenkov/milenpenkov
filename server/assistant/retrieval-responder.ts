import { content, formatRange, publicProjects, SITE_URL } from "@/lib/content";
import { index, tokenize, type SearchResult } from "@/lib/search";
import type { UIBlock } from "@/lib/ui-blocks";
import { classify } from "./policy";

/**
 * Deterministic, model-free responder. Used when no model is configured, when the
 * budget is exhausted, or when the model call fails. Every sentence it emits is
 * copied from validated content, so it cannot invent facts.
 */

export interface Answer {
  text: string;
  blocks: UIBlock[];
  sources: { id: string; title: string; url: string }[];
  route: "answer" | "refuse" | "greeting" | "unknown";
}

const rel = (u: string) => (u.startsWith(SITE_URL) ? u.slice(SITE_URL.length) || "/" : u);

function intent(q: string) {
  const t = q.toLowerCase();
  return {
    resume: /\b(résumé|resume|cv|pdf|download)\b/.test(t),
    contact: /\b(contact|reach|hire|email|linkedin|message|get in touch|available|availability|open to)\b/.test(t),
    projects: /\b(project|projects|portfolio|built|demo|demos|case stud(y|ies)|lab)\b/.test(t),
    experience: /\b(experience|employment|work(s|ed|ing)?|work history|jobs?|roles?|employ(er|ers|ed)|compan(y|ies)|career|years|position|title)\b/.test(t) && !/\bhow (does|do|did)\b[^?]*\bwork\b/.test(t),
    education: /\b(education|degree|universit|studied|certific|cert)\b/.test(t),
    architecture: /\b(architecture|design|how does|how is|pipeline|diagram)\b/.test(t),
    benchmark: /\b(benchmark|wasm|webassembly|rust|performance|faster)\b/.test(t),
    location: /\b(located|based|location|time ?zones?|country|city|live|lives|relocat\w*)\b|\bwhere (is|does) (milen|he|she|they)( (live|come from|located|based))?\??$|\bwhere\b.*\bfrom\b/.test(t),
    languages: /\b(speak|languages?|english|bulgarian)\b/.test(t) && !/\bprogramming\b/.test(t),
    compare: /\b(compare|comparison|difference|versus|vs\.?)\b/.test(t),
  };
}

function findSkill(q: string) {
  const t = q.toLowerCase();
  const tokens = new Set(tokenize(q));
  return content.skills
    .filter((s) => {
      const n = s.name.toLowerCase();
      const base = n.split(/[ (/&]/)[0]!;
      return t.includes(n) || (base.length > 2 && tokens.has(base));
    })
    .slice(0, 3);
}

const GROUPS: { re: RegExp; label: string; groups: string[] }[] = [
  { re: /\bback-?end\b/i, label: "Backend", groups: ["Backend"] },
  { re: /\bfront-?end\b/i, label: "Frontend", groups: ["Frontend"] },
  { re: /\b(cloud|devops|infrastructure|deploy(ment)?s?)\b/i, label: "Cloud and DevOps", groups: ["Cloud & DevOps"] },
  { re: /\b(ai|ml|machine learning|llm)\s+(skills?|experience|technolog(y|ies))\b/i, label: "AI and ML", groups: ["AI & ML"] },
  { re: /\b(tech(nology|nologies)? stack|skills?|technologies|tech)\b/i, label: "All", groups: ["Frontend", "Backend", "Cloud & DevOps", "Practices", "AI & ML", "Systems & Graphics"] },
];

function findGroup(q: string) {
  if (findSkill(q).length) return null; // a specific skill was named
  if (/\bprojects?\b/i.test(q) && !/\bskills?\b/i.test(q)) return null;
  return GROUPS.find((g) => g.re.test(q)) ?? null;
}

function projectsMentioned(hits: SearchResult[]) {
  return [...new Set(hits.filter((h) => h.chunk.category === "portfolio" && publicProjects.some((p) => p.slug === h.chunk.sourceId)).map((h) => h.chunk.sourceId))];
}

export function respond(question: string): Answer {
  const q = question.trim().slice(0, 1000);
  const route = classify(q);
  if (route.kind === "refuse") return { text: route.message, blocks: route.reason === "private" || route.reason === "impersonate" ? [{ type: "ContactCTA" }] : [], sources: [], route: "refuse" };
  if (route.kind === "greeting")
    return { text: "Hi! I'm an AI assistant for Milen Penkov's portfolio. Ask me about Milen's experience, skills, projects or résumé.", blocks: [], sources: [], route: "greeting" };

  const i = intent(q);
  const hits = index.search(q, 6);
  const parts: string[] = [];
  const blocks: UIBlock[] = [];
  const sources = new Map<string, { id: string; title: string; url: string }>();
  const cite = (id: string, title: string, url: string) => sources.set(id, { id, title, url: rel(url) });
  const p = content.profile;

  if (i.resume) {
    parts.push("Milen's résumé is available as an accessible web page and as a PDF download.");
    blocks.push({ type: "ResumeDownload" });
    cite("resume", "Résumé", "/resume");
  }
  if (i.contact) {
    parts.push(`${p.availability}. The preferred contact channel is LinkedIn; code is on GitHub.`);
    blocks.push({ type: "ContactCTA" });
    cite("contact", "Contact", "/contact");
  }
  if (i.location) {
    parts.push(`Milen is based in ${p.location.city}, ${p.location.region}, ${p.location.country} (${p.timezone}).`);
    cite("about", "About", "/about");
  }
  if (i.languages) {
    parts.push(`Spoken languages: ${p.languages.map((l) => `${l.language} (${l.level.toLowerCase()})`).join(", ")}.`);
    cite("about", "About", "/about");
  }

  // Employer questions: confirm documented employers, never confirm others.
  let employmentAnswered = false;
  const asked = q.match(/\b(?:work(?:s|ed|ing)?|employed|job|intern(?:ed)?)\b[^?.]*?\b(?:at|for|with|by)\s+([A-Z][\w&.-]+(?:\s[A-Z][\w&.-]+)?)/);
  const known = content.experience.filter((e) => new RegExp(`\\b${e.company}\\b`, "i").test(q));
  if (asked && !known.some((e) => asked[1]!.toLowerCase().startsWith(e.company.toLowerCase()))) {
    const list = content.experience.map((e) => `${e.company} (${e.role}, ${formatRange(e.start, e.end)})`).join(" and ");
    parts.push(`The portfolio doesn't list ${asked[1]} as an employer. Documented employers: ${list}.`);
    blocks.push({ type: "ExperienceTimeline" });
    cite("experience", "Experience", "/experience");
    employmentAnswered = true;
  }
  for (const e of known) {
    let line = `At ${e.company}, Milen's documented role is ${e.role} (${formatRange(e.start, e.end)}, ${e.workMode.toLowerCase()}, ${e.location}). ${e.highlights.slice(0, 3).join(" ")}`;
    const titleWords = q.toLowerCase().match(/\b(lead|principal|staff|manager|director|cto|head|architect|senior|junior|intern)\b/g) ?? [];
    const mismatch = titleWords.filter((w) => !e.role.toLowerCase().includes(w));
    if (mismatch.length) line += ` The portfolio doesn't document a "${mismatch[0]}" title at ${e.company}.`;
    parts.push(line);
    blocks.push({ type: "ExperienceTimeline", ids: [e.id] });
    cite(`exp-${e.id}`, `${e.role}, ${e.company}`, `/experience#${e.id}`);
    employmentAnswered = true;
  }

  const group = employmentAnswered ? null : findGroup(q);
  if (group) {
    const inGroup = content.skills.filter((s) => group.groups.includes(s.group));
    const pro = inGroup.filter((s) => s.context === "professional");
    const port = inGroup.filter((s) => s.context === "portfolio");
    const describe = (s: (typeof pro)[number]) => {
      const exps = s.experienceIds.flatMap((id) => content.experience.filter((e) => e.id === id)).map((e) => e.company);
      return exps.length ? `${s.name} (${exps.join(", ")})` : s.name;
    };
    if (pro.length) parts.push(`${group.label} skills used professionally, according to the résumé: ${pro.map(describe).join(", ")}.`);
    if (port.length) parts.push(`Demonstrated only in portfolio projects built for this site (not claimed as employment experience): ${port.map((s) => s.name).join(", ")}.`);
    pro.slice(0, 2).forEach((s) => blocks.push({ type: "SkillEvidence", skill: s.name }));
    cite("skills", "Skills and evidence", "/about#skills");
    cite("experience", "Experience", "/experience");
  }

  const skills = group || employmentAnswered ? [] : findSkill(q);
  for (const s of skills) {
    const exps = s.experienceIds.flatMap((id) => content.experience.filter((e) => e.id === id));
    const projs = s.projectSlugs.flatMap((slug) => publicProjects.filter((x) => x.slug === slug));
    if (s.context === "professional") {
      parts.push(exps.length
        ? `${s.name}: used professionally, documented for ${exps.map((e) => `${e.role} at ${e.company}`).join(" and ")}.`
        : `${s.name}: listed on Milen's résumé as a professional skill; the portfolio doesn't tie it to a specific employer.`);
    } else {
      parts.push(`${s.name}: demonstrated in a portfolio project built for this site${projs[0] ? ` (${projs[0].title})` : ""}. This is not claimed as professional experience.`);
      if (projs[0]) { blocks.push({ type: "ProjectCard", slug: projs[0].slug }); cite(projs[0].slug, projs[0].title, `/projects/${projs[0].slug}`); }
    }
    blocks.push({ type: "SkillEvidence", skill: s.name });
    cite("skills", "Skills and evidence", "/about#skills");
  }

  const skillAnswered = skills.length > 0 || group !== null;
  if (i.experience || i.education) {
    if (i.experience && !employmentAnswered && !skillAnswered) {
      const lines = content.experience.map((e) => `${e.role} at ${e.company} (${e.start.slice(0, 4)}–${e.end ? e.end.slice(0, 4) : "present"}, ${e.workMode.toLowerCase()}, ${e.location})`);
      parts.push(`Employment history: ${lines.join("; ")}.`);
      if (/\b(how many|years)\b/i.test(q)) parts.push(`The résumé summary states 6+ years of experience, counted from October 2020.`);
      blocks.push({ type: "ExperienceTimeline" });
      cite("experience", "Experience", "/experience");
    }
    if (i.education) {
      const e = content.education[0]!;
      const c = content.certifications.map((x) => `${x.name} from ${x.issuer}`).join(", ");
      parts.push(`Education: ${e.degree} in ${e.field}, ${e.institution} (${e.startYear}–${e.endYear}). Certification: ${c}.`);
      cite("resume", "Résumé", "/resume");
    }
  }

  const mentioned = projectsMentioned(hits);
  if (skills.length && /\b(years|how long|professional(ly)?)\b/i.test(q) && skills.every((s) => s.context === "portfolio")) {
    parts.push("The portfolio doesn't document any professional use of this, so there is no number of years to report.");
  }
  const wantsProjects = i.projects || i.architecture || (i.benchmark && !skillAnswered);
  if (wantsProjects || (mentioned.length && !parts.length)) {
    const domainAI = /\b(ai|llm|rag|assistant|mcp|machine learning|ml|inference)\b/i.test(q);
    let slugs = mentioned.length ? mentioned : publicProjects.map((x) => x.slug);
    if (domainAI && !mentioned.length) slugs = publicProjects.filter((x) => x.domains.includes("AI")).map((x) => x.slug);
    if (i.benchmark && !mentioned.includes("wasm-benchmark")) slugs = ["wasm-benchmark", ...slugs];
    slugs = slugs.slice(0, i.compare ? 3 : i.architecture ? 1 : 2);
    const projs = slugs.flatMap((s) => publicProjects.filter((x) => x.slug === s));
    if (projs.length) {
      parts.push(`Relevant portfolio projects (built for this site to demonstrate capabilities, not employment work): ${projs.map((x) => `${x.title}: ${x.summary}`).join(" ")}`);
      if (i.compare && projs.length >= 2) blocks.push({ type: "ProjectComparison", slugs: projs.map((x) => x.slug) });
      else projs.forEach((x) => blocks.push({ type: "ProjectCard", slug: x.slug }));
      if (i.architecture && projs[0]?.diagramId) {
        parts.push(projs[0].architecture);
        blocks.push({ type: "ArchitectureDiagram", id: projs[0].diagramId as "site" | "assistant" | "wasm" | "local-ai" });
      }
      if (i.benchmark) blocks.push({ type: "BenchmarkChart" });
      projs.forEach((x) => cite(x.slug, x.title, `/projects/${x.slug}`));
    }
  }

  // Fall back to the best-matching passages when no intent matched.
  if (!parts.length && hits.length && hits[0]!.score > 2.5) {
    const top = hits.slice(0, 2);
    parts.push(top.map((h) => h.chunk.text).join(" "));
    top.forEach((h) => cite(h.chunk.id, `${h.chunk.title}: ${h.chunk.heading}`, h.chunk.url));
  }

  if (!parts.length) {
    return {
      text: "The portfolio doesn't document that, so I can't answer it without guessing. You could browse the projects or experience pages, or ask Milen directly on LinkedIn.",
      blocks: [{ type: "ContactCTA" }],
      sources: [],
      route: "unknown",
    };
  }

  const srcList = [...sources.values()].slice(0, 6);
  if (srcList.length) blocks.push({ type: "SourceList", sources: srcList.map((s) => ({ title: s.title, url: s.url })) });
  return { text: parts.join("\n\n"), blocks: dedupe(blocks).slice(0, 6), sources: srcList, route: "answer" };
}

function dedupe(blocks: UIBlock[]) {
  const seen = new Set<string>();
  return blocks.filter((b) => { const k = JSON.stringify(b); if (seen.has(k)) return false; seen.add(k); return true; });
}
