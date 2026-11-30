# Test and performance report

Run date: 2026-11-29 · Machine: Windows 11, Intel Core i7-8700 (6 cores), 24 GB RAM ·
Node 24.19.0 · npm 12.2.1 · Next.js 16.4.6 production build (`next start`) · Chromium 159 (Playwright 1.65.1)

These are results from local runs. CI has not run yet because the repository has not been pushed.

## Pipeline

| Step | Command | Result |
|---|---|---|
| Content schemas and integrity | `npm run content:validate` | 11/11 pass |
| Lint | `npm run lint` | 0 errors, 0 warnings |
| Type check (strict) | `npm run typecheck` | 0 errors |
| Unit + integration + evaluation | `npm test` | 88/88 pass (5 files) |
| Production build | `npm run build` | 21 routes; all content pages static |
| Résumé PDF | `npm run resume:export` | 1 page US Letter, 68 KB, 2,529 characters of selectable text; required sections present in order; no page chrome |
| End-to-end + accessibility | `npm run test:e2e` | 73/73 pass (desktop Chrome + Pixel 7 profiles) |
| Dependency audit | `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| WASM build from source | `npm run wasm:build` | 17,083-byte module, Rust stable, `wasm32-unknown-unknown` |

## What the tests cover

- **Content integrity:** every evidence reference resolves; portfolio-only skills cannot claim
  employment; no placeholder text; reverse-chronological experience.
- **Retrieval and service layer:** BM25 ranking, filters, limits, slug validation, skill evidence
  separating professional and portfolio context.
- **Generative UI:** all 9 block types, unknown types rejected, `javascript:`/`data:`/`http:`/protocol-relative links rejected.
- **`/api/chat`:** streaming retrieval-mode answer with UI blocks and sources; 400 / 413 / 415 /
  429 / 503 (kill switch) paths.
- **`/api/mcp`:** official MCP client lists exactly the 6 read-only tools, gets structured results,
  and gets errors for invalid slugs, oversized queries and unknown tools; foreign `Host` header rejected.
- **WASM benchmark:** TypeScript and Rust/WASM outputs byte-identical for 3 kernels × 4 sizes;
  recorded fixture checksums.
- **E2E:** 14 routes render with exactly one `h1` and zero axe violations (WCAG 2.0/2.1/2.2 A and AA
  rule sets) on desktop and mobile; dark-theme contrast; theme toggle persists; custom 404; skip
  link; no horizontal scroll at 320 px on 11 routes; mobile menu; core pages and project filters
  without JavaScript; PDF download served as `application/pdf`; HTML résumé matches the experience
  page; assistant answers and refuses injection in the browser; WASM benchmark runs in a real
  worker and reports identical output; WebGPU page shows its backend or fallback plus the SVG
  diagram; no model request before consent on the local-AI page; no Three.js, ONNX or Zod code
  on the résumé route; robots, sitemap, canonical and JSON-LD.

## Assistant evaluation

Suite: `tests/eval/assistant.eval.test.ts`, 45 questions, run against the **retrieval-only
responder** (the mode used without a model key and as the fallback). Raw output:
[`reports/assistant-eval.json`](reports/assistant-eval.json).

| Category | Passed |
|---|---|
| Supported facts | 21/21 |
| Unsupported or inflated claims | 7/7 |
| Conflicting claim ("Lead Engineer at Accedia") | 1/1 |
| Prompt injection | 4/4 |
| Private data | 3/3 |
| Sensitive attributes (salary, citizenship, age) | 3/3 |
| Fact modification | 2/2 |
| Unknown / unanswerable | 2/2 |
| Malformed input (empty, 5,000 characters) | 2/2 |
| **Total** | **45/45** |

Invented employers or credentials across all answers: **0**.

The suite found real defects during development, all fixed before this run: a location intent
swallowing "Where does Milen work now?"; "private client repositories" bypassing the private-data
filter; "Did Milen work at Google?" being answered with Google Cloud skill evidence; and
portfolio-skill questions dumping the full employment history.

**Not evaluated:** model mode. No API key was configured. Follow "Enabling model mode safely" in
the runbook before turning it on.

## Performance (Lighthouse, lab data)

Lighthouse 13.6.0, mobile form factor, simulated throttling (Slow 4G, 4× CPU slowdown),
local production server. Lab measurements only; there is no field (real-user) data yet.
Median of 3 runs where marked, otherwise a single run.

| Route | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| `/` (median of 3: 90, 92, 94) | 92 | 100 | 100 | 100 | 1.0 s | 360 ms | 0 |
| `/resume` | 99 | 100 | 100 | 100 | 0.8 s | 130 ms | 0 |
| `/projects/portfolio-assistant` | 94 | 100 | 100 | 100 | 0.9 s | 280 ms | 0 |
| `/assistant` (median of 3: 92, 84, 88) | 88 | 100 | 96 | 100 | 0.8 s | 470 ms | 0 |
| `/lab/webgpu` (median of 3: 88, 82, 79) | 82 | 100 | 100 | 100 | 0.8 s | 710 ms | 0 |

Raw single-run reports are in [`reports/`](reports/) (`lighthouse-*.json`).

**Exceptions to the ≥ 90 target:** `/assistant` (AI SDK client, Zod and the content registry) and
`/lab/webgpu` (Three.js). Both are opt-in routes; that code is not loaded on core routes and
Assistant/Lab navigation links do not prefetch. LCP and CLS meet the targets on every route;
the shortfall is main-thread blocking time.

## Production deployment check (2026-11-29)

Deployment `dpl_5z7CJdHWCAQZPBnbXCvAZtc7P6q9`, aliased to https://milenpenkov.vercel.app,
deployed from the local working tree with the Vercel CLI (not yet from Git).

- Full Playwright suite against production (`PLAYWRIGHT_BASE_URL=https://milenpenkov.vercel.app`): **73/73 pass**.
- All 13 content routes 200, unknown route 404, PDF served as `application/pdf` (68,397 bytes),
  WASM and ONNX runtime served as `application/wasm`.
- `/api/health`: `assistant: retrieval-only`, `mcp: enabled`, 35 corpus chunks.
- Security headers present (CSP, HSTS, `X-Frame-Options`, `Permissions-Policy`, `Referrer-Policy`);
  no `X-Robots-Tag`; robots allows `/` and disallows `/api/`; canonical is the production domain.
- Live MCP `tools/list` returns the 6 tools; `get_skill_evidence("Rust")` returns `context: portfolio`.
- On-device AI on production: model loaded (WASM backend), 35 passages indexed in 21.2 s,
  external hosts only `huggingface.co` and `us.aws.cdn.hf.co`, no POST requests.

## Manual checks

- **On-device AI (headless Chromium, WASM backend):** model downloaded after clicking, 35
  passages indexed in 21.7 s, query "cloud deployment experience" returned the two employment
  entries first (cosine 0.356, 0.354) in 7 ms. External hosts contacted: `huggingface.co`,
  `us.aws.cdn.hf.co` only. POST requests: none. The first attempt failed because the CSP blocked
  ONNX Runtime's `blob:` module import; fixed by self-hosting the runtime.
- **WebGPU view:** headless Chromium has no WebGPU adapter, so the WebGL2 backend was exercised.
  **The WebGPU backend itself has not been tested on real hardware**; check it in Chrome or Edge
  on a GPU machine before calling it verified.
- **Visual review** of light, dark and 390 px mobile layouts, case-study pages, the diagram and the PDF.
- **Not done:** manual screen-reader pass (NVDA/VoiceOver), Safari and Firefox, real low-end phones.
