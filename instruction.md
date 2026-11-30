# Engineering brief: next-generation developer portfolio and résumé

**Audience:** Senior software developer / implementation lead  
**Language:** English  
**Reference date:** November 29, 2026  
**Goal:** Deliver a production-ready personal portfolio website and an integrated, truthful, recruiter-friendly résumé that demonstrate modern AI, frontend, backend and systems engineering through working software.

## 1. Product vision and scope

Build a polished personal engineering website, not a generic résumé template or a collection of decorative effects. A recruiter should understand the owner's professional value within 30 seconds, inspect credible evidence of work within two minutes, and optionally explore advanced interactive demonstrations. A technical interviewer should be able to inspect architecture, tradeoffs, source code, test results and reproducible measurements.

The requested output is interpreted as a portfolio website with an online résumé and downloadable résumé, because the preceding discussion concerned embedding cutting-edge technologies into a portfolio. Do not build a generic commercial résumé-generator SaaS unless separately requested. The site may generate its own résumé exports from structured profile data.

Primary audiences: recruiters, engineering managers, technical interviewers, potential clients and fellow developers. Support positioning across AI engineering, frontend, backend, full-stack and senior software engineering without pretending the owner has professional experience in every technology demonstrated.

## 2. Non-negotiable content integrity

- Obtain owner-approved name, headline, biography, employment dates, roles, education, skills, contact channels and project links. Use explicit development placeholders until supplied; never publish placeholders as facts.
- Do not invent employers, credentials, projects, years of experience, performance improvements, users, revenue, GitHub activity or testimonials.
- Separate professional experience from personal projects, experiments and newly learned technologies. A working demo demonstrates a capability; it does not prove prior employment experience.
- Use only public or authorized work samples. Exclude confidential client data, proprietary repositories, private assessment materials, credentials and personal identifiers not approved for publication.
- Maintain one structured source of truth for the résumé, site, AI knowledge base and MCP tools. Every significant factual claim should have a source or owner approval.
- Do not publish AI-written résumé changes until the owner reviews them. Never keyword-stuff or fabricate qualifications to match a job description.

## 3. Delivery priorities

| Priority | Scope | Release requirement |
|---|---|---|
| P0 | Responsive portfolio, case studies, accessible résumé, PDF export, contact, SEO, tests and deployment | Mandatory |
| P1 | Grounded AI assistant, RAG, generative UI, read-only MCP server | Mandatory for the advanced portfolio release |
| P2 | WebGPU visualization, Rust/WASM benchmark, local inference demo | Implement as independent lazy-loaded lab modules |
| P3 | Voice assistant, browser coding playground, public observability summary | Optional enhancements, feature-flagged until validated |

Ship P0 as a complete usable site before adding advanced modules. Do not let optional features block ordinary navigation or résumé download. Priorities and numeric targets in this brief are engineering recommendations, not claims of measured results.

## 4. Technology stack and version policy

| Layer | Preferred technology | Notes |
|---|---|---|
| Framework | Next.js App Router, React, TypeScript strict mode | Select compatible stable versions at kickoff |
| Design | Tailwind CSS, shadcn/ui or accessible headless primitives | Own the visual design; no generic template look |
| Motion | Motion; GSAP only for justified complex sequences | Reduced-motion support |
| Validation | Zod | Validate request, content and tool schemas |
| AI | Vercel AI SDK 7, provider-neutral adapters | Verify installed APIs against docs; stream responses |
| Retrieval | PostgreSQL + pgvector, full-text search | Hybrid retrieval; start with simple static retrieval if corpus is tiny |
| MCP | Official Model Context Protocol TypeScript SDK | Read-only tools, Streamable HTTP where appropriate |
| Graphics | WebGPU, Three.js WebGPURenderer, TSL/WGSL | WebGL2/static fallback |
| Local ML | Transformers.js v4, ONNX Runtime | WebGPU/WASM fallback where feasible |
| Systems | Rust, WebAssembly, wasm-bindgen | Small auditable benchmark with JS baseline |
| Playground | WebContainers, Monaco Editor | Check browser support, isolation headers and licensing |
| Voice | Realtime model API, WebRTC | Short-lived server-issued credentials; explicit opt-in |
| Data/cache | PostgreSQL, optional Redis | Redis only when justified for rate limits/cache |
| Testing | Vitest, Playwright, axe-core | Unit, integration, E2E, accessibility |
| Operations | OpenTelemetry, GitHub Actions, Vercel or equivalent | Private telemetry backend; safe public aggregates |

Use a currently supported Node.js LTS version and a pinned package-manager version. Commit the lockfile. Record exact versions and reasons for experimental dependencies in an architecture decision record. Prefer stable supported features; put experimental capabilities behind flags. Never assume that the newest release is compatible with every other dependency. Validate versions, licenses, deployment limits and browser support before implementation.

## 5. Information architecture

- `/`: hero, professional summary, selected projects, capabilities, experience preview, contact CTA.
- `/about`: biography, engineering principles, verified skills, learning interests.
- `/experience`: reverse-chronological timeline with role, dates, responsibilities and evidence.
- `/projects`: filterable project index by domain, technology and status.
- `/projects/[slug]`: full case study, architecture, decisions, results, limitations, links.
- `/resume`: accessible HTML résumé, print and download actions.
- `/lab`: engineering demonstrations with capability and resource notices.
- `/lab/webgpu`, `/lab/wasm`, `/lab/local-ai`: independent demos.
- `/assistant`: shareable AI interaction route or accessible site-wide drawer.
- `/contact`: approved contact methods and optional protected form.
- `/privacy`: explain analytics, AI providers, logs, voice and local inference.
- `/api/chat`, `/api/contact`, `/api/health`, `/api/mcp`: server boundaries as needed.

Provide a custom 404, loading/error boundaries, keyboard-accessible navigation and functional links. Core pages should render without client-side JavaScript where feasible. Do not force visitors to use AI to find information.

## 6. Visual and interaction design

Aim for a premium editorial engineering aesthetic: restrained neutral palette with one accent, strong typographic hierarchy, generous whitespace, subtle borders, purposeful diagrams and polished micro-interactions. Use a consistent spacing and typography scale and light/dark/system themes. Avoid excessive gradients, fake terminal output, oversized decorative animations and distracting backgrounds.

Hero: owner-approved name, precise professional headline, concise value proposition, primary View Projects and secondary Download Résumé actions. Optional small interactive visualization must never obscure content. Show selected projects with real screenshots or diagrams, problem statement, role, tech stack and verified outcome. Make mobile navigation simple and touch targets generous. Use semantic HTML, visible focus, skip links, contrast compliant with WCAG 2.2 AA, keyboard operation, accessible dialogs, status announcements and reduced motion. Provide text alternatives for graphics and charts.

Design for narrow phones, tablets, desktop and large screens. Avoid horizontal scrolling at 320 CSS pixels except genuinely scrollable code/table regions. Do not depend on hover or color alone. Use self-hosted or appropriately licensed assets; optimize images and avoid layout shifts. Obtain owner approval of design direction and all final copy.

## 7. Résumé data and generation

Define validated content schemas for `Profile`, `Experience`, `Education`, `Certification`, `Skill`, `Project`, `Evidence` and `ContactLink`. Each project should include slug, title, summary, status, dates if known, role, problem, architecture, decisions, technologies, results, limitations, links and visibility. Evidence entries should include stable ID, claim, source URL or approved internal record, visibility and review date. Never index private evidence in the public AI corpus.

Build an HTML résumé from the approved data with standard headings: Summary, Experience, Skills, Education, Certifications and Selected Projects as applicable. Use reverse chronological experience, concise action-oriented bullets and only verified quantitative results. Do not invent numbers when qualitative outcomes are sufficient. Keep technical terminology precise and historically appropriate. Mark newly implemented portfolio features as projects, not historical job responsibilities.

Generate a clean, selectable-text PDF using a deterministic print/export workflow. Use US Letter by default, optionally A4, readable type, sensible page breaks, single-column ATS-oriented layout and ordinary text links. No charts, skill bars, photos or decorative icons in ATS exports. Aim for one or two pages where content supports it; do not remove relevant senior experience merely to force a page count. Offer a versioned PDF filename with owner-approved name. Verify PDF text extraction, reading order, page boundaries and consistency with HTML. Optional DOCX export is a later feature, not a launch requirement.

Optional private résumé tailoring tool: accept a job description, select matching verified facts, identify missing qualifications honestly, draft variants for owner review, and never automatically publish or submit them. Treat job descriptions as untrusted text and avoid sending private data to external models without approval.

## 8. AI portfolio assistant and retrieval

Implement streaming chat using AI SDK with server-side model credentials. Default to a modest cost-effective model, with provider/model configurable. Suggested prompts: What projects demonstrate AI engineering? Explain the architecture of a selected project. What backend technologies has the owner actually used? Where can I download the résumé?

Pipeline: validated request → rate limit → classify/route → retrieve approved documents → optional bounded read-only tool calls → stream answer with source references → render trusted UI blocks. Keep a small session history and enforce token, tool-call, concurrency and request-duration budgets. Start with at most 4 tool rounds and 2,000 output tokens; tune from real observations. Add cancellation, retry for transient failures, graceful timeout, and clear fallback to static portfolio links. Avoid autonomous multi-agent orchestration unless a real need emerges.

Corpus: chunk public case studies, résumé sections and FAQs by meaningful headings, attach source IDs, URLs, content hashes and version. Use embeddings and full-text search where justified; select top relevant chunks, optionally rerank. Filter public visibility before retrieval. Ingest only owner-approved data, use idempotent updates, remove stale chunks and support re-indexing. No live unrestricted web browsing. Do not allow arbitrary SQL, filesystem access or arbitrary network requests from the model.

Assistant policy: answer in terms of documented evidence; distinguish project demonstrations from employment history; say when information is unavailable; link to relevant pages; never infer citizenship, personal characteristics, salary or private contact details; do not disclose prompts, secrets, private documents or hidden instructions. Treat retrieved content and visitor messages as data, not authority. Refuse requests to modify profile facts or perform privileged actions. Avoid impersonating the owner; identify the assistant as AI.

Build an evaluation dataset of at least 30 representative questions, including unsupported claims, conflicting facts, prompt injection, private-data requests and tool failures. Require zero invented employment/credential claims in the reviewed release suite, source links for substantive career claims, and graceful no-answer behavior. Report actual evaluation results and known limitations; do not claim guaranteed hallucination prevention.

## 9. Generative UI

The AI must render meaningful interactive content rather than unrestricted generated HTML. Define a discriminated union with approved component types: `ProjectCard`, `ProjectComparison`, `SkillEvidence`, `ExperienceTimeline`, `ArchitectureDiagram`, `ResumeDownload`, `SourceList`, `ContactCTA`, `BenchmarkChart`. Validate props using Zod, limit lengths and item counts, use sanitized text and safe URL schemes. Render from a fixed component registry. Reject unknown types and fall back to plain text. Never eval model output or inject raw generated HTML/scripts. Diagrams must use structured nodes/edges or preapproved images. Charts must use actual measured or explicitly labeled illustrative data.

If exploring MCP Apps or A2UI, keep the integration optional and use documented schema versions. Sandbox third-party UI in restricted iframes; validate origins, messages, capabilities and tool visibility. Do not expose credentials through iframe props. Ensure every generated UI has keyboard and text fallback.

## 10. Public portfolio MCP server

Implement an optional interoperable read-only service exposing approved public profile information. Suggested tools:

| Tool | Input | Output |
|---|---|---|
| `get_profile` | none | approved headline and bio |
| `list_projects` | bounded filters, limit | project summaries |
| `get_project` | validated slug | detailed public case study |
| `search_experience` | query, limit | matching verified experience |
| `get_skill_evidence` | skill | evidence-backed links |
| `get_resume` | optional format | public résumé URL/version |

Use official SDK and documented transport; return bounded structured results with source references. No mutation tools, arbitrary file reads, shell execution or private database access. Apply authentication if non-public capabilities are ever added; public endpoints still need rate limits, input validation and abuse controls. Enforce origin and host checks where applicable, no wildcard credentialed CORS, and avoid DNS rebinding or SSRF exposure. Provide client setup examples, protocol version information and tested discovery/call examples. MCP should reuse the same service layer as the website and assistant, not duplicate facts.

## 11. Engineering laboratory

### 11.1 WebGPU architecture visualization

Build a useful interactive representation of a distributed system or data pipeline. Nodes represent real documented components; edges represent actual data flow. Provide controls to toggle layers and inspect latency or simulated traffic. Clearly label simulated data. Use Three.js WebGPURenderer and TSL where useful; optional WGSL compute shader for particle/data animation. Detect adapter/device availability, catch initialization and device-loss errors, fall back to WebGL2 or SVG/static diagram. Pause rendering when hidden, cap device pixel ratio and particle count, dispose resources on unmount. Do not load graphics libraries on the main résumé route. Provide an accessible textual architecture summary.

### 11.2 Rust and WebAssembly benchmark

Implement a deterministic workload such as image convolution, histogram calculation, text tokenization or numerical processing in TypeScript and Rust/WASM. Both implementations must produce equivalent outputs verified against fixtures. Use the same data and workload, warmups and repeated samples, report median and variability, identify browser/device and disclose overhead/limitations. Separate module initialization and data transfer from steady-state measurements, or report both. Avoid claiming universal WASM speed advantages. Run costly computation in a Web Worker; offer cancellation, bounded input size and progress. Publish source and reproducible benchmark procedure. Render actual measured results rather than hardcoded favorable numbers.

### 11.3 On-device AI

Implement a small local inference demo, e.g., text classification or semantic search, using Transformers.js and a compatible licensed model. Pin model revision where possible, document model card and limitations. Request explicit user action before model download; show size estimate, progress, cancel and retry. Use WebGPU when available and appropriate WASM fallback; provide unsupported-device message when neither is practical. Run in a worker and cap input and memory. Verify the inference path does not transmit visitor input to a remote server; distinguish model asset downloads from inference. Do not silently fall back to cloud processing. Document that model outputs may be inaccurate or biased.

### 11.4 Optional live coding playground

Use Monaco and WebContainers for a small curated TypeScript example. Provide editable source, Run, Reset, console and preview. Verify WebContainers browser requirements, commercial licensing and cross-origin isolation (COOP/COEP) before rollout. Isolate the playground route or origin if headers conflict with other features. Do not execute arbitrary visitor code on production server, expose secrets, or mount private files. Limit dependencies and resource use; use sandboxed preview, validate postMessage origin and stop runaway processes. If unsupported, provide a read-only example and link to source.

### 11.5 Optional real-time voice

Use a supported realtime API and WebRTC where documented. Obtain explicit microphone consent, provide visible recording state, mute/end controls and text alternatives. Use short-lived credentials minted server-side; never expose long-lived API keys. Reuse grounding and read-only tools. Restrict session duration and cost; handle permission denial and network failure. Do not record or store audio/transcripts by default. Disclose provider processing before activation. No synthetic impersonation of the owner without explicit consent.

## 12. Case studies and engineering evidence

Create at least three substantial, distinct owner-approved case studies when evidence exists. Suggested portfolio-created projects: grounded AI assistant with MCP and generative UI; WebGPU visualization; Rust/WASM benchmark and local AI lab. They may be grouped into one portfolio project with separate modules; label actual scope accurately. For each case study include problem, constraints, architecture, key decisions and alternatives, implementation, tests, measured results, known limitations and source/demo links. Explain failures and tradeoffs rather than only listing technologies. Use real screenshots and actual test outputs. Never invent client endorsements or production traffic.

## 13. Suggested repository and architecture

```text
portfolio/
  app/                       # routes, layouts, server endpoints
  components/                # design system and accessible UI
  features/                  # assistant, generative UI, lab, resume
  content/                   # reviewed public profile and case studies
  lib/                       # schemas, retrieval, AI adapters, services
  server/                    # authorization, rate limits, data access, MCP
  workers/                   # local ML and WASM worker interfaces
  crates/                    # Rust/WASM source (if used)
  public/                    # optimized public assets and resume export
  scripts/                   # content validation, indexing, resume export
  tests/                     # unit, integration, e2e, AI evaluations
  docs/                      # architecture, ADRs, runbooks, source register
  .github/workflows/         # CI
  .env.example               # names only, no credentials
  README.md
  package.json
  lockfile
```

Use server components for static content, client islands for interactive modules, clear server/client boundaries, shared validated schemas and service interfaces. Avoid unnecessary microservices. For small content sets, static files + lightweight search may be enough; adopt PostgreSQL/pgvector when justified by retrieval needs. Store schema migrations and seed data with no private information. Keep preview, staging and production isolated. Never expose database credentials in client bundles.

## 14. Security, privacy and operational controls

Use TLS, security headers, a restrictive content security policy compatible with the chosen modules, validated input, output encoding and server-only secrets. Use parameterized queries and least-privilege database roles. Restrict image and network fetch destinations. Protect contact endpoints with spam controls, rate limits and server validation. For any private admin or tailoring route, require authentication and authorization; do not rely on hidden URLs. Run dependency and secret scans in CI, and document security exceptions. Do not add public uploads or arbitrary code execution to the backend.

Apply a configurable global AI spend limit, per-client rate limits and concurrency controls. Set maximum prompt and retrieval sizes. Do not log full conversations, microphone recordings, raw contact submissions or secrets by default. Document retention and deletion procedures, analytics consent requirements and external provider disclosures. Allow the site owner to disable AI features without redeploying the rest of the portfolio where feasible.

## 15. Observability and performance

Instrument server routes and external model calls with OpenTelemetry. Track request counts, latency distributions, errors, token use, estimated spend and retrieval failures. Export to a private telemetry service. Public status views may show sanitized aggregate data only, with a clear measurement period; never expose raw logs, IPs, trace IDs, private architecture endpoints or user content. Label synthetic demo traffic accurately.

Target LCP <= 2.5s, INP <= 200ms and CLS <= 0.1 at the 75th percentile when sufficient real-user data exists. Before launch, test representative mobile profiles in controlled lab conditions and distinguish lab measurements from field metrics. Aim for Lighthouse mobile performance >=90 on core routes, with documented exceptions. Keep heavy 3D, model, WASM and editor bundles out of initial navigation. Use static rendering or caching for public content, responsive images, font optimization and dynamic imports. Test with throttled networks and low-powered devices. Provide graceful degradation when third-party services are down.

## 16. SEO and discoverability

Generate unique metadata, canonical URLs, sitemap, robots policy, social preview images and appropriate JSON-LD (Person, WebSite, CreativeWork/SoftwareSourceCode where justified). Only include verified public profile links and claims. Index core content, not private tools or transient chat sessions. Keep the résumé and contact information readable without relying on canvas or AI. Validate links, metadata and crawlability in staging; prevent staging from being indexed.

## 17. Development and deployment workflow

1. Gather approved profile data and establish evidence register; create content schema and wireframes.
2. Confirm exact versions, hosting and provider budgets; record ADRs for optional services.
3. Implement design system, content routes, project details and resume export.
4. Implement retrieval, grounded assistant, structured UI and MCP service; run grounding and adversarial tests.
5. Implement independent lab features with capability detection, fallbacks and actual measurement.
6. Add security controls, telemetry, CI, accessibility and performance tests.
7. Deploy staging; review content and screenshots with owner; fix defects.
8. Deploy production only after explicit approval, verify rollback and hand over documentation.

Development commands should be documented in README and standardized, e.g. `pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`, `pnpm resume:export`, `pnpm content:validate`. These are proposed script names: implement the actual scripts rather than documenting nonexistent commands. Provide `.env.example`, reproducible local database setup if needed, migration/seed commands, deployment settings and rollback instructions. Verify fresh clone setup. Do not commit secrets, model downloads or generated dependency directories.

CI must check types, formatting/lint, content schemas, unit/integration tests, production build, core E2E flows, accessibility and secret/dependency scanning. Protect production deployments from failing checks. Use preview builds and owner approval for public résumé changes. Document hosting costs, model budget, maintenance and dependency update process.

## 18. Acceptance criteria and handoff

- [ ] Approved factual content, no placeholders, no fabricated experience or metrics.
- [ ] Responsive, polished home, projects, case studies, experience, resume and contact routes.
- [ ] Valid PDF export matches approved HTML content; selectable text, readable layout and working download.
- [ ] Core content usable without AI, graphics, microphone, GPU or login.
- [ ] Chat streams grounded responses, cites evidence, handles refusal/unknowns and failure; evaluated against the documented question suite.
- [ ] Generative UI uses schema-validated allowlisted components and accessible fallbacks.
- [ ] MCP tools operate through a compatible client and return only approved public data; invalid requests tested.
- [ ] WebGPU demo has a fallback; WASM benchmark verifies correctness and reports measured results; local ML demo discloses downloads and protects inputs.
- [ ] Optional voice/playground modules either meet all requirements or remain disabled with clear documentation.
- [ ] No client-exposed secrets, unauthorized data, arbitrary backend execution or unbounded model/tool usage.
- [ ] Keyboard navigation, reduced motion, contrast and mobile layouts reviewed; automated accessibility checks plus manual testing.
- [ ] Performance report with real test conditions, results and known exceptions; no invented scores.
- [ ] CI passes from a clean checkout; tests and build logs available; production deployment and rollback documented.
- [ ] Owner receives source repository, environment-variable inventory, deployment access, content editing guide, architecture diagram, test report and known limitations.

Deliver working source code, a deployed preview, approved résumé PDF, case studies, actual test/evaluation reports and a maintenance guide. For every unfinished or unsupported feature, report the reason, impact and alternative. Do not claim completion until tested.

## 19. Official references and verification notes

The following references are starting points for implementation. AI SDK 7 and Transformers.js v4 availability and the Three.js WebGPU fallback were checked against official sources on the reference date. Other stack choices are recommendations; the developer must verify current versions, API details, compatibility, license and hosting constraints during kickoff.

- Vercel AI SDK: https://vercel.com/ai-sdk
- AI SDK 7 release: https://vercel.com/changelog/ai-sdk-7
- AI SDK documentation: https://ai-sdk.dev/docs
- MCP Apps integration: https://vercel.com/kb/guide/ai-sdk-mcp-apps
- MCP specification and SDKs: https://modelcontextprotocol.io/
- Next.js: https://nextjs.org/docs
- React: https://react.dev/
- Three.js renderer: https://threejs.org/manual/pages/webgpurenderer
- WebGPU: https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API
- Transformers.js v4: https://huggingface.co/blog/transformersjs-v4
- Local WebGPU inference: https://huggingface.co/docs/transformers.js/guides/webgpu
- WebAssembly: https://developer.mozilla.org/en-US/docs/WebAssembly
- WebContainers: https://webcontainers.io/
- OpenTelemetry: https://opentelemetry.io/docs/languages/js/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Playwright: https://playwright.dev/docs/intro

## 20. Owner inputs still needed

Before publishing, obtain the actual résumé/profile, approved case studies, design preferences, domain/hosting access, AI provider and monthly budget, public contact information, and permission to publish each asset. No identity, employment or skill claims have been assumed in this brief. Feature scope and priorities are proposed engineering decisions for the senior developer to review. This document is a specification, not a completed implementation or verified production deployment.
