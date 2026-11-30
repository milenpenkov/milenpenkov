/**
 * Owner-approved public profile.
 *
 * Source: the owner's existing portfolio site and résumé (kept in /legacy for reference)
 * and the linked LinkedIn profile. Edit facts here only; the site, résumé, PDF export,
 * assistant corpus and MCP server all read from this module.
 */

export const profile = {
  name: "Milen Penkov",
  headline: "Full-Stack Software Engineer · Frontend, Backend & AI",
  currentTitle: "Senior Software Engineer at Novatekra",
  location: { city: "Troyan", region: "Lovech", country: "Bulgaria", countryCode: "BG" },
  timezone: "EET (UTC+2), with comfortable overlap with EU and US time zones",
  availability: "Open to frontend, backend, full-stack and AI engineering roles, remote or hybrid",
  summary:
    "Full-stack software engineer with 6+ years of experience across frontend, backend, cloud and AI. Builds React and TypeScript interfaces, Node.js and Python services and REST APIs, deployed on AWS and GCP with CI/CD. Senior Software Engineer on a remote US-based team since July 2022, owning features end to end, integrating AI-powered automation into product workflows and mentoring engineers. Recent open-source projects add RAG, LLM tool calling, MCP and on-device inference.",
  bio: [
    "I'm a software engineer based in Bulgaria with 6+ years of experience building scalable, reliable and intelligent software. Since July 2022 I've worked as a Senior Software Engineer at Novatekra, a US-based company, collaborating remotely across time zones on full-stack products from architecture to production.",
    "Before that I was a Software Engineer at Accedia in Sofia, building client-facing React and TypeScript applications and Node.js services for international customers.",
    "I care about software architecture, clean code, performance and security, and about the people side of engineering: clear technical direction, thoughtful code reviews and mentoring. Lately I've been focused on AI-powered features and automation that remove manual work and give the business real value.",
    "I work across the whole stack: interfaces that are fast and accessible, APIs and services that are reliable, and AI features that are grounded and measurable. The projects on this site show each of those in working, tested code.",
  ],
  principles: [
    { title: "Own outcomes, not tickets", body: "Turn ambiguous requirements into clear, incremental technical plans and see them through to production." },
    { title: "Quality is a team habit", body: "Raise the bar through code reviews, automated testing and CI/CD rather than heroics." },
    { title: "Make trade-offs explicit", body: "Communicate options and their costs clearly to engineers, product and stakeholders." },
  ],
  languages: [
    { language: "Bulgarian", level: "Native" },
    { language: "English", level: "Professional working proficiency" },
  ],
  contacts: [
    { id: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/milen-p-221656452/", display: "linkedin.com/in/milen-p-221656452", preferred: true },
    { id: "github", label: "GitHub", url: "https://github.com/milenpenkov", display: "github.com/milenpenkov", preferred: false },
  ],
  evidence: ["ev-profile-owner", "ev-novatekra", "ev-accedia"],
};
