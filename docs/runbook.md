# Runbook

## Environment variables

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | build + runtime | `https://milenpenkov.vercel.app` | Canonical URLs, sitemap, JSON-LD, MCP allowed host. **Set this to the real domain.** |
| `SITE_INDEXABLE` | **build time** | `true` | `false` makes a no-index build (robots `Disallow: /`, `noindex` meta, `X-Robots-Tag`). Use for staging/previews. |
| `AI_GATEWAY_API_KEY` | runtime, server only | unset | Enables model mode. Unset means retrieval-only mode. |
| `AI_MODEL` | runtime | `anthropic/claude-haiku-5.5` | Any Vercel AI Gateway model ID. |
| `ASSISTANT_ENABLED` | runtime | `true` | `false` returns 503 from `/api/chat`; the rest of the site is unaffected. |
| `ASSISTANT_MAX_REQUESTS_PER_DAY` | runtime | `500` | Model calls per instance per UTC day before falling back to retrieval-only. |
| `ASSISTANT_RATE_LIMIT_PER_MINUTE` | runtime | `8` | Chat requests per client per minute. |
| `MCP_ENABLED` | runtime | `true` | `false` returns 503 from `/api/mcp`. |

No variable is required for the site to work.

## Deploy (Vercel, recommended)

The site needs a Node runtime for `/api/chat` and `/api/mcp`, so plain GitHub Pages no longer
works (the previous static site is in `legacy/`).

1. Import the GitHub repository in Vercel. Framework preset: Next.js. Install: `npm ci`.
   Build: `npm run build`. Node 24.
2. Set `NEXT_PUBLIC_SITE_URL` for Production. For Preview, also set `SITE_INDEXABLE=false`.
3. Optionally add `AI_GATEWAY_API_KEY` (Production only) and set a spend limit in the AI Gateway
   dashboard as well as `ASSISTANT_MAX_REQUESTS_PER_DAY`.
4. Protect `main` in GitHub: require the `CI / checks` and `CI / secrets` jobs to pass.
5. Add the custom domain in Vercel, then update `NEXT_PUBLIC_SITE_URL` and redeploy.

Promote to production only after reviewing the preview deployment.

### Current deployment

- Project `milenpenkov` in Vercel team "STar" (`st-ar3`), account `milenpenkovdev-7541`.
  Production URL https://milenpenkov.vercel.app. `NEXT_PUBLIC_SITE_URL` is set for Production.
- `vercel.json` pins the Next.js preset, `npm ci` and `npm run build`; `package.json` `engines`
  pins Node 24. `.vercelignore` keeps local artefacts out of CLI uploads.
- On the original workstation the CLI credentials for this account live in a separate config
  folder, so commands need `--global-config ~/.vercel-milen`, e.g.
  `npx vercel --global-config ~/.vercel-milen deploy --prod`.
- The first deployment was uploaded from the local working tree. To get automatic deployments,
  push the repo to GitHub and connect it under **Project → Settings → Git**.
- Smoke-test any deployment: `PLAYWRIGHT_BASE_URL=https://<url> npm run test:e2e`.

## Rollback

- Vercel: **Deployments → previous production deployment → Promote to Production** (instant,
  no rebuild).
- Git: `git revert <commit>` on `main`, then let CI and the deployment run.
- Emergency kill switches without redeploying: set `ASSISTANT_ENABLED=false` or
  `MCP_ENABLED=false` and redeploy env only (Vercel applies env changes on the next deployment;
  use **Redeploy** on the current deployment).

## Editing content

1. Edit `content/profile.ts`, `content/career.ts` or `content/projects.ts`.
2. Every claim needs an evidence ID that exists in `evidence` (`content/career.ts`).
   Portfolio-only skills must not reference employment. Placeholder words (TODO, TBD) fail the build.
3. Run `npm run content:validate && npm test`.
4. If the résumé changed: bump `RESUME_VERSION` in `lib/content.ts`, run `npm run build`, then
   `npm run resume:export` and commit the new PDF in `public/` (delete the old one).
5. Open a pull request; review the preview deployment before merging.

## Enabling model mode safely

1. Set `AI_GATEWAY_API_KEY` on a **preview** deployment first.
2. Ask the 45 questions in `tests/eval/assistant.eval.test.ts` in the chat UI and check each
   answer against the expectations there (no invented employers, credentials or numbers;
   refusals for injection/private/sensitive requests; links to sources).
3. Record the results in `docs/test-report.md`, then enable it in production.

## Updating dependencies

- Monthly: `npm outdated`, update minor versions, run the full check list below.
- Major upgrades (Next, AI SDK, MCP SDK, Transformers.js, three): one at a time, read the
  migration guide, update ADR 0001.
- After upgrading `@huggingface/transformers`, `npm run build` re-copies the matching ONNX runtime
  into `public/ort/`; run the local-AI check in `docs/test-report.md`.

Full check list (same as CI):

```bash
npm run content:validate && npm run lint && npm run typecheck && npm test \
  && npm run build && npm run resume:export && npm run test:e2e
```

## Costs

- Hosting: fits Vercel's free Hobby tier for personal, non-commercial use; a commercial site
  needs Pro. Bandwidth is dominated by the opt-in on-device demo (~27 MB runtime from this site
  per first use).
- Model: only in model mode; bounded by `ASSISTANT_MAX_REQUESTS_PER_DAY` × instances ×
  (≤ 2,000 output tokens + context). Set a hard limit in the AI Gateway dashboard too.

## Observability (not yet implemented)

There is no telemetry backend configured, and the app logs no message content. To add
OpenTelemetry: add `instrumentation.ts` with `@vercel/otel`, export to a private backend
(Grafana Cloud, Honeycomb, etc.), and pass `telemetry: { isEnabled: true, recordInputs: false,
recordOutputs: false }` to `streamText` so prompts and answers are not recorded (verify the exact
option names against the AI SDK 7 telemetry docs before relying on them).
