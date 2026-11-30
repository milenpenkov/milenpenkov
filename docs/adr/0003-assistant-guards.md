# ADR 0003: Assistant guards and retrieval-only fallback

Date: 2026-11-29 · Status: accepted

## Decision

1. **Two answer modes.** If `AI_GATEWAY_API_KEY` is set and the daily budget allows, answer with
   a model (`AI_MODEL`, default `anthropic/claude-haiku-5.5`) via `streamText`, with at most
   5 steps (4 tool rounds), 2,000 output tokens, temperature 0.2, a 30 s timeout and 1 retry.
   Otherwise answer with the deterministic retrieval responder. Both stream the same
   UI-message protocol, so the client doesn't care.
2. **Policy routing before retrieval** (`server/assistant/policy.ts`): prompt-injection,
   fact-modification, impersonation, sensitive-attribute and private-data requests get fixed
   refusals and never reach the model.
3. **Bounded inputs.** Body ≤ 64 KB, ≤ 40 messages, last message ≤ 1,000 characters, only the
   last 6 text turns are used; non-text parts are discarded.
4. **Limits, in memory, per instance:** token bucket per client IP
   (`ASSISTANT_RATE_LIMIT_PER_MINUTE`, default 8), 20 concurrent streams,
   `ASSISTANT_MAX_REQUESTS_PER_DAY` model calls (default 500). Exhausting the budget falls back
   to retrieval-only mode with a notice instead of failing.
5. **Generative UI by reference.** The model chooses a block and IDs through `show_ui`; the
   client renders facts from content. Max 6 blocks per answer.

## Consequences

- On serverless hosting each instance has its own counters, so the effective global limit is
  `limit × instances`. Acceptable for a personal site. **For strict limits** add a shared store
  (e.g. Upstash Redis) behind `server/rate-limit.ts`.
- The policy regexes are heuristics and will have false positives and negatives; the
  architectural guarantees (read-only tools, public-only corpus, UI by reference) are what
  actually bound the damage.
- Model-mode quality is not covered by CI (it would need a key and cost money). Run the
  evaluation questions manually against model mode before enabling it; see the runbook.
