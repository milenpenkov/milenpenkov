# Architecture

## Overview

```text
Browser ──HTML/JS──▶ Static pages (prerendered, CDN)
   │
   ├─ streamed chat ─▶ /api/chat ─┬─ policy + rate limit + budget
   │                              ├─ BM25 retrieval over the public corpus
   │                              ├─ model mode: AI SDK streamText + ≤4 read-only tool steps ─▶ AI Gateway
   │                              └─ retrieval-only mode: deterministic responder
   │
   ├─ MCP clients ──▶ /api/mcp (stateless Streamable HTTP, read-only tools)
   │
   └─ Web Workers: Rust/WASM benchmark · Transformers.js (model files from Hugging Face)

/api/chat, /api/mcp ──▶ lib/service.ts ──▶ lib/content.ts (Zod-validated) ◀── content/*.ts
```

The same diagram is rendered on the home page from `content/projects.ts` (`diagrams[0]`).

## Layers

| Layer | Location | Notes |
|---|---|---|
| Content | `content/` | Plain TypeScript data. Edited by hand, reviewed by the owner. |
| Schemas and integrity | `lib/schemas.ts`, `lib/content.ts` | Zod schemas plus cross-reference checks (evidence IDs, skill to employment links, placeholder text). Fails build and tests if invalid. |
| Corpus and search | `lib/corpus.ts`, `lib/search.ts` | Heading-level chunks with source IDs, URLs and FNV-1a hashes. BM25 with a small synonym map. Public content only. |
| Service layer | `lib/service.ts` | Read-only, input-validated, bounded queries. Used by the assistant tools and MCP. |
| Assistant | `server/assistant/` | `handler.ts` (HTTP, validation, limits, streaming), `policy.ts` (classification and instructions), `retrieval-responder.ts` (model-free answers). |
| Generative UI | `lib/ui-blocks.ts`, `features/assistant/registry.tsx` | Discriminated union of 9 blocks. Blocks reference content by ID; the renderer reads facts from content, never from model text. Validated on server and client. |
| MCP | `server/mcp.ts` | Official TypeScript SDK, `WebStandardStreamableHTTPServerTransport`, stateless, JSON responses, DNS-rebinding protection. |
| Lab | `features/lab/`, `workers/`, `crates/bench/` | Each demo is loaded only on its own route. |

## Rendering

- All content pages are statically prerendered. `/projects` is dynamic only because filters use
  query parameters (so they work without JavaScript).
- Client components ("islands"): theme toggle, active-nav state, print button, chat, lab demos.
- Core pages work without JavaScript (verified by an e2e test): content, navigation, the
  project filters and the mobile menu (native `<details>`).

## Security boundaries

- No secrets reach the client. The only server secret is `AI_GATEWAY_API_KEY`.
- Model tools are read-only functions over public content; there is no file system, SQL,
  shell or network access from the model.
- CSP: `default-src 'self'`; scripts from self only (plus `'unsafe-inline'` for Next's inline
  bootstrap and `'wasm-unsafe-eval'` for WebAssembly); `connect-src` adds only Hugging Face hosts
  for the opt-in model download. The ONNX runtime is self-hosted to avoid a CDN and `blob:` scripts.
- Other headers: HSTS, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `nosniff`,
  restrictive `Permissions-Policy`, COOP.
- Rate limits: chat token bucket per client (default 8 per minute), concurrency cap of 20,
  daily model-call budget; MCP 30 per minute per client. All in memory, per instance (see ADR 0003).

## What is deliberately not built

| Feature | Status | Reason |
|---|---|---|
| PostgreSQL + pgvector | Not used | Corpus is 35 chunks; in-process BM25 is sufficient and deterministic (ADR 0002). |
| Contact form / `/api/contact` | Not built | No email delivery service or spam protection configured; LinkedIn is the owner's preferred channel. |
| Voice assistant | Not built (P3) | Requires a realtime provider, budget and consent decisions from the owner. |
| WebContainers playground | Not built (P3) | Needs COOP/COEP isolation that conflicts with the rest of the site, plus a commercial licence review. |
| Public observability page | Not built (P3) | Needs a telemetry backend; see runbook for the OpenTelemetry plan. |
| DOCX résumé | Not built | Listed as a later feature in the brief. |
| Résumé tailoring tool | Not built | Optional; needs authentication and owner review flow. |
