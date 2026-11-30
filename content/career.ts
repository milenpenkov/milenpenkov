/** Employment, education, certifications, skills and the evidence register. */

const REVIEWED = "2026-11-29";
const LINKEDIN = "https://www.linkedin.com/in/milen-p-221656452/";

export const evidence = [
  { id: "ev-profile-owner", claim: "Name, headline, location, languages and contact channels as published by the owner.", source: "Owner-supplied portfolio site and LinkedIn profile", sourceUrl: LINKEDIN, visibility: "public", reviewed: REVIEWED },
  { id: "ev-novatekra", claim: "Senior Software Engineer at Novatekra, July 2022 to present, full-time, remote (Los Angeles, CA, USA).", source: "Owner-supplied résumé and LinkedIn profile", sourceUrl: LINKEDIN, visibility: "public", reviewed: REVIEWED },
  { id: "ev-accedia", claim: "Software Engineer at Accedia, October 2020 to July 2022, full-time, hybrid (Sofia, Bulgaria).", source: "Owner-supplied résumé and LinkedIn profile", sourceUrl: LINKEDIN, visibility: "public", reviewed: REVIEWED },
  { id: "ev-education", claim: "Bachelor's degree in Computer Software Engineering, St. Cyril and St. Methodius University of Veliko Tarnovo, 2016 to 2020.", source: "Owner-supplied résumé and LinkedIn profile", sourceUrl: LINKEDIN, visibility: "public", reviewed: REVIEWED },
  { id: "ev-softuni", claim: "React JS Certificate, Software University (SoftUni), issued December 2023.", source: "Owner-supplied résumé and LinkedIn profile", sourceUrl: LINKEDIN, visibility: "public", reviewed: REVIEWED },
  { id: "ev-skills", claim: "Skills listed by the owner on their résumé (not tied to a specific employer unless an experience entry says so).", source: "Owner-supplied résumé", sourceUrl: LINKEDIN, visibility: "public", reviewed: REVIEWED },
  { id: "ev-repo", claim: "Source code, tests and CI configuration for the portfolio projects.", source: "This portfolio's public source repository", sourceUrl: "https://github.com/milenpenkov/milenpenkov", visibility: "public", reviewed: REVIEWED },
] as const;

export const experience = [
  {
    id: "novatekra",
    company: "Novatekra",
    role: "Senior Software Engineer",
    start: "2022-07",
    end: null,
    location: "Los Angeles, CA, USA",
    workMode: "Remote",
    employmentType: "Full-time",
    summary: "Full-stack product engineering for a US-based company in a fully remote team.",
    highlights: [
      "Lead the design and delivery of full-stack features end to end, from technical design to production rollout.",
      "Build React and TypeScript applications backed by Node.js and Python services deployed on AWS and GCP.",
      "Drive engineering quality through code reviews, automated testing and CI/CD pipelines.",
      "Integrate AI-powered capabilities and automation into product workflows.",
      "Mentor engineers and work closely with product and stakeholders across time zones.",
    ],
    technologies: ["React", "TypeScript", "Node.js", "Python", "AWS", "GCP"],
    evidence: ["ev-novatekra"],
  },
  {
    id: "accedia",
    company: "Accedia",
    role: "Software Engineer",
    start: "2020-10",
    end: "2022-07",
    location: "Sofia, Bulgaria",
    workMode: "Hybrid",
    employmentType: "Full-time",
    summary: "Client-facing web applications and backend services for international customers.",
    highlights: [
      "Developed and maintained client-facing web applications with React and TypeScript for international customers.",
      "Built REST APIs and backend services in Node.js, with deployments on Google Cloud Platform.",
      "Worked in agile teams covering planning, estimation, peer reviews and release cycles.",
      "Improved front-end performance and code maintainability by refactoring and adding reusable components.",
    ],
    technologies: ["React", "TypeScript", "JavaScript", "Node.js", "GCP"],
    evidence: ["ev-accedia"],
  },
] as const;

export const education = [
  {
    id: "vtu",
    institution: "St. Cyril and St. Methodius University of Veliko Tarnovo",
    degree: "Bachelor's degree",
    field: "Computer Software Engineering",
    startYear: 2016,
    endYear: 2020,
    evidence: ["ev-education"],
  },
] as const;

export const certifications = [
  { id: "softuni-react", name: "React JS Certificate", issuer: "Software University (SoftUni)", issued: "2023-12", evidence: ["ev-softuni"] },
] as const;

const N = ["novatekra"];
const NA = ["novatekra", "accedia"];

export const skills = [
  // Professional: backed by employment entries.
  { name: "React", group: "Frontend", context: "professional", experienceIds: NA, projectSlugs: ["portfolio-assistant"], evidence: ["ev-novatekra", "ev-accedia", "ev-softuni"] },
  { name: "TypeScript", group: "Frontend", context: "professional", experienceIds: NA, projectSlugs: ["portfolio-assistant", "wasm-benchmark"], evidence: ["ev-novatekra", "ev-accedia"] },
  { name: "JavaScript", group: "Frontend", context: "professional", experienceIds: ["accedia"], projectSlugs: [], evidence: ["ev-accedia", "ev-skills"] },
  { name: "HTML & CSS", group: "Frontend", context: "professional", experienceIds: [], projectSlugs: ["portfolio-site"], evidence: ["ev-skills"] },
  { name: "Accessible, responsive UI", group: "Frontend", context: "professional", experienceIds: [], projectSlugs: ["portfolio-site"], evidence: ["ev-skills"] },
  { name: "Node.js", group: "Backend", context: "professional", experienceIds: NA, projectSlugs: ["portfolio-assistant"], evidence: ["ev-novatekra", "ev-accedia"] },
  { name: "Python", group: "Backend", context: "professional", experienceIds: N, projectSlugs: [], evidence: ["ev-novatekra"] },
  { name: "REST APIs", group: "Backend", context: "professional", experienceIds: ["accedia"], projectSlugs: [], evidence: ["ev-accedia"] },
  { name: "SQL & NoSQL databases", group: "Backend", context: "professional", experienceIds: [], projectSlugs: [], evidence: ["ev-skills"] },
  { name: "AWS", group: "Cloud & DevOps", context: "professional", experienceIds: N, projectSlugs: [], evidence: ["ev-novatekra"] },
  { name: "Google Cloud Platform", group: "Cloud & DevOps", context: "professional", experienceIds: NA, projectSlugs: [], evidence: ["ev-novatekra", "ev-accedia"] },
  { name: "CI/CD", group: "Cloud & DevOps", context: "professional", experienceIds: N, projectSlugs: ["portfolio-site"], evidence: ["ev-novatekra"] },
  { name: "Docker", group: "Cloud & DevOps", context: "professional", experienceIds: [], projectSlugs: [], evidence: ["ev-skills"] },
  { name: "Git", group: "Cloud & DevOps", context: "professional", experienceIds: [], projectSlugs: ["portfolio-site"], evidence: ["ev-skills"] },
  { name: "System design", group: "Practices", context: "professional", experienceIds: N, projectSlugs: ["portfolio-assistant"], evidence: ["ev-novatekra", "ev-skills"] },
  { name: "Automated testing", group: "Practices", context: "professional", experienceIds: N, projectSlugs: ["portfolio-site", "portfolio-assistant", "wasm-benchmark"], evidence: ["ev-novatekra"] },
  { name: "Code review & mentoring", group: "Practices", context: "professional", experienceIds: N, projectSlugs: [], evidence: ["ev-novatekra"] },
  { name: "Agile / Scrum", group: "Practices", context: "professional", experienceIds: ["accedia"], projectSlugs: [], evidence: ["ev-accedia", "ev-skills"] },
  { name: "AI-powered automation", group: "AI & ML", context: "professional", experienceIds: N, projectSlugs: ["portfolio-assistant"], evidence: ["ev-novatekra"] },

  // Portfolio: demonstrated in this repository. Not claims of prior employment use.
  { name: "Next.js App Router", group: "Frontend", context: "portfolio", experienceIds: [], projectSlugs: ["portfolio-site", "portfolio-assistant"], evidence: ["ev-repo"] },
  { name: "Tailwind CSS", group: "Frontend", context: "portfolio", experienceIds: [], projectSlugs: ["portfolio-site"], evidence: ["ev-repo"] },
  { name: "Zod schema validation", group: "Backend", context: "portfolio", experienceIds: [], projectSlugs: ["portfolio-site", "portfolio-assistant"], evidence: ["ev-repo"] },
  { name: "Playwright & axe testing", group: "Practices", context: "portfolio", experienceIds: [], projectSlugs: ["portfolio-site"], evidence: ["ev-repo"] },
  { name: "LLM tool calling", group: "AI & ML", context: "portfolio", experienceIds: [], projectSlugs: ["portfolio-assistant"], evidence: ["ev-repo"] },
  { name: "Retrieval-augmented generation", group: "AI & ML", context: "portfolio", experienceIds: [], projectSlugs: ["portfolio-assistant"], evidence: ["ev-repo"] },
  { name: "Vercel AI SDK", group: "AI & ML", context: "portfolio", experienceIds: [], projectSlugs: ["portfolio-assistant"], evidence: ["ev-repo"] },
  { name: "Model Context Protocol (MCP)", group: "AI & ML", context: "portfolio", experienceIds: [], projectSlugs: ["portfolio-assistant"], evidence: ["ev-repo"] },
  { name: "Transformers.js (on-device inference)", group: "AI & ML", context: "portfolio", experienceIds: [], projectSlugs: ["local-ai-search"], evidence: ["ev-repo"] },
  { name: "Rust", group: "Systems & Graphics", context: "portfolio", experienceIds: [], projectSlugs: ["wasm-benchmark"], evidence: ["ev-repo"] },
  { name: "WebAssembly", group: "Systems & Graphics", context: "portfolio", experienceIds: [], projectSlugs: ["wasm-benchmark"], evidence: ["ev-repo"] },
  { name: "WebGPU & Three.js", group: "Systems & Graphics", context: "portfolio", experienceIds: [], projectSlugs: ["webgpu-architecture"], evidence: ["ev-repo"] },
] as const;
