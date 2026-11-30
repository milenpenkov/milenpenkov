# Milen Penkov · Portfolio

Personal portfolio and résumé for **Milen Penkov, Lead Software Engineer** (Troyan, Bulgaria).

**Live:** https://milenpenkov.vercel.app (Vercel project `milenpenkov`, team "STar")
Next.js App Router site with an online and PDF résumé, case studies, a grounded AI assistant,
a read-only MCP server, and an engineering lab (WebGPU, Rust/WebAssembly, on-device AI).

All facts come from one validated content layer in [`content/`](content/). The pages, the résumé,
the PDF, the assistant's search index and the MCP tools all read from it.

## Requirements

| Tool | Version | Needed for |
|---|---|---|
| Node.js | 24 LTS | everything |
| npm | 12 (pinned in `packageManager`) | everything |
| Rust + `wasm32-unknown-unknown` | stable | only to rebuild the benchmark module; a built copy is committed in `public/wasm/` |
| Playwright Chromium | via `npx playwright install chromium` | PDF export and end-to-end tests |

## Commands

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

## Project layout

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

## Configuration

Copy `.env.example` to `.env.local`. Every variable is optional:

- Without `AI_GATEWAY_API_KEY`, the assistant runs in **retrieval-only mode**: deterministic
  answers built from the content, with no model calls and no cost.
- `ASSISTANT_ENABLED=false` / `MCP_ENABLED=false` switch those features off at runtime.
- `SITE_INDEXABLE=false` at **build time** makes a no-index staging build.

See [docs/runbook.md](docs/runbook.md) for deployment, rollback, budgets and the full variable list.

## Documentation

- [Architecture](docs/architecture.md)
- [Decision records](docs/adr/)
- [Runbook: deploy, rollback, operate, edit content](docs/runbook.md)
- [MCP server: client setup](docs/mcp.md)
- [Test and performance report](docs/test-report.md)
