# ADR 0001: Stack and versions

Date: 2026-11-29 · Status: accepted

## Decision

| Package | Version | Why |
|---|---|---|
| Node.js | 24 LTS | Current LTS; AI SDK 7 requires ≥ 22. |
| npm | 12.2.1 (pinned via `packageManager`) | Ships with Node 24 here; avoids adding pnpm. |
| next | 16.4.6 | Current stable App Router. Turbopack builds. |
| react / react-dom | 19.3.1 | Required by Next 16. |
| typescript | 6.0.3 | TypeScript 7 (native compiler) is out, but Next's build-time type checking targets the JS compiler API; 6.x avoids that risk. |
| tailwindcss | 4.3.5 | CSS-first config with design tokens as CSS variables. |
| zod | 4.6.7 | Peer of AI SDK 7; used for content, request, tool and UI-block schemas. |
| ai / @ai-sdk/react | 7.0.184 / 4.x | AI SDK 7 APIs verified against the installed docs: `instructions` (not `system`), `isStepCount`, `createUIMessageStream`. Provider-neutral via the AI Gateway model string. |
| @modelcontextprotocol/sdk | 1.32.2 | Official SDK; web-standard Streamable HTTP transport works in Next route handlers. Protocol version 2025-11-25. |
| three | 0.187.0 | `three/webgpu` WebGPURenderer with automatic WebGL2 fallback; TSL for node materials. |
| @huggingface/transformers | 4.3.2 | Transformers.js v4; bundles onnxruntime-web 1.31.0-dev (self-hosted). |
| vitest / @playwright/test / @axe-core/playwright | 5.1.2 / 1.65.1 / 4.14.x | Unit, integration, e2e and accessibility testing. |
| unpdf | latest | Text extraction to verify the résumé PDF. |

## Deviations from the brief

- **No shadcn/ui or Motion.** The UI is small; hand-written accessible components and CSS
  transitions (with reduced-motion support) avoid extra dependencies.
- **Raw `extern "C"` WASM exports instead of wasm-bindgen** (see the case study): two functions
  over a byte buffer don't need generated glue, and the result is a 17 KB module.
- **onnxruntime-web is a dev-channel build** because that's what Transformers.js 4.3.2 pins.
  The on-device demo is labelled experimental for this reason.
