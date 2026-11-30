# Milen Penkov · Full-Stack Software Engineer

**Frontend, Backend & AI** · Troyan, Bulgaria (EET, UTC+2) · Senior Software Engineer at Novatekra

[![Live site](https://img.shields.io/badge/Live-milenpenkov.vercel.app-000?logo=vercel)](https://milenpenkov.vercel.app)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-milen--p-0A66C2?logo=linkedin)](https://www.linkedin.com/in/milen-p-221656452/)
[![GitHub](https://img.shields.io/badge/GitHub-milenpenkov-181717?logo=github)](https://github.com/milenpenkov)

I'm a full-stack software engineer with **6+ years of experience** across frontend, backend,
cloud and AI. I build React and TypeScript interfaces, Node.js and Python services and REST
APIs, and deploy them on AWS and GCP with CI/CD. Since July 2022 I've been a Senior Software
Engineer on a remote, US-based team, where I own features end to end, add AI-powered automation
to product workflows and mentor other engineers.

> **Open to** frontend, backend, full-stack and AI engineering roles, remote or hybrid.
> The best way to reach me is [LinkedIn](https://www.linkedin.com/in/milen-p-221656452/).

## Expertise

| Area | Professional experience | Shown in this repository |
|---|---|---|
| **Frontend** | React, TypeScript, JavaScript, HTML & CSS, accessible and responsive UI | Next.js App Router, React 19, Tailwind CSS v4 |
| **Backend** | Node.js, Python, REST APIs, SQL and NoSQL databases | Zod schema validation, API route handlers |
| **Cloud & DevOps** | AWS, Google Cloud Platform, CI/CD, Docker, Git | GitHub Actions, Vercel |
| **AI & ML** | AI-powered automation in product workflows | RAG, LLM tool calling, Vercel AI SDK, Model Context Protocol (MCP), Transformers.js |
| **Systems & Graphics** | | Rust, WebAssembly, WebGPU and Three.js |
| **Practices** | System design, automated testing, code review and mentoring, Agile/Scrum | Playwright and axe accessibility testing |

## Experience

**Senior Software Engineer · Novatekra**\
Jul 2022 to present · Los Angeles, CA, USA (remote)

- Lead the design and delivery of full-stack features end to end, from technical design to production rollout.
- Build React and TypeScript applications backed by Node.js and Python services on AWS and GCP.
- Drive engineering quality through code reviews, automated testing and CI/CD pipelines.
- Integrate AI-powered capabilities and automation into product workflows.
- Mentor engineers and work closely with product and stakeholders across time zones.

**Software Engineer · Accedia**\
Oct 2020 to Jul 2022 · Sofia, Bulgaria (hybrid)

- Developed and maintained client-facing React and TypeScript applications for international customers.
- Built REST APIs and backend services in Node.js, deployed on Google Cloud Platform.
- Worked in agile teams across planning, estimation, peer reviews and release cycles.
- Improved front-end performance and maintainability through refactoring and reusable components.

## Education and certification

- **B.Sc. Computer Software Engineering**, St. Cyril and St. Methodius University of Veliko Tarnovo (2016 to 2020)
- **React JS Certificate**, Software University (SoftUni), December 2023

**Languages:** Bulgarian (native), English (professional working proficiency)

## How I work

- **Own outcomes, not tickets.** Turn unclear requirements into clear, step-by-step technical plans and see them through to production.
- **Quality is a team habit.** Raise the bar through code reviews, automated testing and CI/CD rather than heroics.
- **Make trade-offs explicit.** Explain options and their costs clearly to engineers, product and stakeholders.

## Featured projects

These were built for this portfolio to show what I can do. They are separate from my employment history.

| Project | What it shows | Try it |
|---|---|---|
| **Grounded portfolio assistant** | Streaming RAG assistant with LLM tool calling, a read-only MCP server and schema-validated generative UI. Passes all 45 questions in its evaluation suite with zero invented facts. | [/assistant](https://milenpenkov.vercel.app/assistant) |
| **Accessible portfolio and résumé site** | Next.js site generated from one Zod-validated content layer. Zero axe violations on 14 routes, Lighthouse Accessibility and SEO 100, verified PDF export, works without JavaScript. | [Live site](https://milenpenkov.vercel.app) |
| **Rust and WebAssembly benchmark** | The same image convolution in TypeScript and in Rust compiled to a 17 KB WASM module, with byte-identical output checked in CI. | [/lab/wasm](https://milenpenkov.vercel.app/lab/wasm) |
| **WebGPU architecture view** | Interactive 3D model of this site's architecture with Three.js WebGPURenderer, falling back to WebGL2 or an accessible SVG. | [/lab/webgpu](https://milenpenkov.vercel.app/lab/webgpu) |
| **On-device semantic search** | Search that runs fully in the browser with Transformers.js and ONNX Runtime. The model downloads only after consent and queries never leave the device. | [/lab/local-ai](https://milenpenkov.vercel.app/lab/local-ai) |

Each project has a full case study (problem, constraints, design decisions, tests, results and
limitations) on the [projects page](https://milenpenkov.vercel.app/projects).

---

## About this repository

The live site runs on Vercel (project `milenpenkov`, team "STar"). It is a Next.js App Router
site with an online and PDF résumé, case studies, a grounded AI assistant, a read-only MCP server
and an engineering lab (WebGPU, Rust/WebAssembly, on-device AI).

All facts come from one validated content layer in [`content/`](content/). The pages, the résumé,
the PDF, the assistant's search index and the MCP tools all read from it. To update anything in
the profile above, edit `content/` first and keep this README in step.

### Requirements

| Tool | Version | Needed for |
|---|---|---|
| Node.js | 24 LTS | everything |
| npm | 12 (pinned in `packageManager`) | everything |
| Rust + `wasm32-unknown-unknown` | stable | only to rebuild the benchmark module; a built copy is committed in `public/wasm/` |
| Playwright Chromium | via `npx playwright install chromium` | PDF export and end-to-end tests |

### Commands

```bash
npm ci                    # install from the lockfile
npm run dev               # development server on http://localhost:3000
npm run lint              # ESLint
npm run typecheck         # TypeScript strict mode
npm run content:validate  # content schemas and integrity checks
npm test                  # unit + integration + assistant evaluation (Vitest)
npm run build             # copies WASM/ONNX assets, then production build
npm run resume:export     # writes and verifies public/Milen-Penkov-Resume-<version>.pdf (needs a build)
npm run test:e2e          # Playwright end-to-end + axe accessibility tests (needs a build)
npm run wasm:build        # rebuild the Rust benchmark module (needs Rust)
```

> **Windows note:** run commands from a path with an upper-case drive letter (`C:\...`).
> A lower-case `c:\` working directory makes Vitest load two copies of itself and fail with
> "failed to find the current suite".

### Project layout

```text
app/          routes, layouts, API route handlers (/api/chat, /api/mcp, /api/health)
components/   design system and shared UI (diagram, timeline, cards)
features/     assistant UI, generative-UI registry, résumé, lab demos
content/      owner-approved profile, career, case studies (the source of truth)
lib/          Zod schemas, content loader, corpus, BM25 search, service layer, UI-block schema
server/       assistant handler and policy, retrieval responder, rate limits, MCP server
workers/      Web Workers for the benchmark and on-device inference
crates/bench  Rust source for the WebAssembly benchmark
scripts/      résumé export, asset copy
tests/        unit, integration, eval (Vitest) and e2e (Playwright)
docs/         architecture, ADRs, runbook, test report, reports/
legacy/       the previous static site, kept for reference; safe to delete
```

### Configuration

Copy `.env.example` to `.env.local`. Every variable is optional:

- Without `AI_GATEWAY_API_KEY`, the assistant runs in **retrieval-only mode**: deterministic
  answers built from the content, with no model calls and no cost.
- `ASSISTANT_ENABLED=false` / `MCP_ENABLED=false` switch those features off at runtime.
- `SITE_INDEXABLE=false` at **build time** makes a no-index staging build.

See [docs/runbook.md](docs/runbook.md) for deployment, rollback, budgets and the full variable list.

### Documentation

- [Architecture](docs/architecture.md)
- [Decision records](docs/adr/)
- [Runbook: deploy, rollback, operate, edit content](docs/runbook.md)
- [MCP server: client setup](docs/mcp.md)
- [Test and performance report](docs/test-report.md)
