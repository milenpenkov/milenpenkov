/**
 * Case studies. All four are portfolio projects built in this repository (Nov 2026).
 * They demonstrate capabilities; they are not employment history.
 * `results` must only contain things that were actually measured or verified;
 * docs/test-report.md holds the raw outputs they summarise.
 */

const REPO = "https://github.com/milenpenkov/milenpenkov";

export const diagrams = [
  {
    id: "site",
    title: "Portfolio system architecture",
    summary:
      "Visitors load statically rendered pages from the edge. Interactive features are client islands. The assistant and MCP endpoints are server routes that read the same validated content layer; the assistant optionally calls a model through the AI Gateway. Lab demos run entirely in the browser.",
    nodes: [
      { id: "browser", label: "Browser", layer: "client" },
      { id: "lab", label: "Lab workers", layer: "client" },
      { id: "cdn", label: "Static pages (CDN)", layer: "edge" },
      { id: "chat", label: "/api/chat", layer: "server" },
      { id: "mcp", label: "/api/mcp", layer: "server" },
      { id: "services", label: "Portfolio service layer", layer: "server" },
      { id: "content", label: "Validated content (Zod)", layer: "data" },
      { id: "index", label: "BM25 corpus index", layer: "data" },
      { id: "gateway", label: "AI Gateway (optional)", layer: "external" },
      { id: "hf", label: "Hugging Face model files", layer: "external" },
    ],
    edges: [
      { from: "browser", to: "cdn", label: "HTML · JS" },
      { from: "browser", to: "chat", label: "streamed chat" },
      { from: "browser", to: "lab", label: "postMessage" },
      { from: "lab", to: "hf", label: "opt-in model download" },
      { from: "chat", to: "services", label: "bounded tools" },
      { from: "mcp", to: "services", label: "read-only tools" },
      { from: "services", to: "content", label: "reads" },
      { from: "services", to: "index", label: "search" },
      { from: "chat", to: "gateway", label: "model call" },
    ],
  },
  {
    id: "assistant",
    title: "Assistant request pipeline",
    summary:
      "A request is validated, rate limited and budget checked, then answered either by a model with bounded read-only tools or, without a configured model, by a deterministic retrieval-only responder. Both paths stream text, sources and allowlisted UI blocks.",
    nodes: [
      { id: "req", label: "POST /api/chat", layer: "edge" },
      { id: "validate", label: "Zod validation", layer: "server" },
      { id: "limit", label: "Rate limit · budget", layer: "server" },
      { id: "retrieve", label: "Retrieve public chunks", layer: "server" },
      { id: "model", label: "Model + ≤4 tool steps", layer: "external" },
      { id: "fallback", label: "Retrieval-only responder", layer: "server" },
      { id: "ui", label: "UI registry render", layer: "client" },
    ],
    edges: [
      { from: "req", to: "validate", label: "JSON" },
      { from: "validate", to: "limit", label: "ok" },
      { from: "limit", to: "retrieve", label: "ok" },
      { from: "retrieve", to: "model", label: "if configured" },
      { from: "retrieve", to: "fallback", label: "otherwise" },
      { from: "model", to: "ui", label: "text · data-ui" },
      { from: "fallback", to: "ui", label: "text · data-ui" },
    ],
  },
  {
    id: "wasm",
    title: "Benchmark harness",
    summary:
      "The page posts a job to a dedicated worker. The worker generates a deterministic grayscale image, runs a 3×3 convolution in TypeScript and in Rust compiled to WebAssembly, checks that both outputs are byte-identical, and reports timing samples back.",
    nodes: [
      { id: "page", label: "Benchmark page", layer: "client" },
      { id: "worker", label: "Web Worker", layer: "client" },
      { id: "ts", label: "TypeScript kernel", layer: "client" },
      { id: "wasm", label: "Rust → WASM kernel", layer: "client" },
      { id: "verify", label: "Output equality check", layer: "client" },
    ],
    edges: [
      { from: "page", to: "worker", label: "job · cancel" },
      { from: "worker", to: "ts", label: "same input" },
      { from: "worker", to: "wasm", label: "same input" },
      { from: "ts", to: "verify", label: "bytes" },
      { from: "wasm", to: "verify", label: "bytes" },
      { from: "verify", to: "page", label: "samples · progress" },
    ],
  },
  {
    id: "local-ai",
    title: "On-device semantic search",
    summary:
      "After explicit consent, a worker downloads a pinned embedding model, embeds the public portfolio passages and the visitor's query locally, and ranks passages by cosine similarity. The query never leaves the device.",
    nodes: [
      { id: "page", label: "Search page", layer: "client" },
      { id: "worker", label: "Inference worker", layer: "client" },
      { id: "runtime", label: "ONNX Runtime (WebGPU / WASM)", layer: "client" },
      { id: "hf", label: "Model files (download only)", layer: "external" },
    ],
    edges: [
      { from: "page", to: "worker", label: "consent · query" },
      { from: "worker", to: "hf", label: "fetch weights once" },
      { from: "worker", to: "runtime", label: "embed" },
      { from: "worker", to: "page", label: "ranked passages" },
    ],
  },
] as const;

export const projects = [
  {
    slug: "portfolio-assistant",
    title: "Grounded portfolio assistant with MCP and generative UI",
    summary:
      "A streaming assistant that answers questions about this portfolio only from approved public content, cites its sources, renders allowlisted UI components, and exposes the same facts to other agents through a read-only MCP server.",
    resumeLine: "Streaming RAG assistant with LLM tool calling, a read-only MCP server and schema-validated generative UI; passes a 45-question evaluation suite.",
    status: "in-progress",
    kind: "portfolio",
    dates: { start: "2026-11", end: null },
    role: "Sole designer and engineer",
    domains: ["AI", "Backend", "Frontend"],
    problem:
      "Recruiters and interviewers ask the same factual questions about a candidate. A chat assistant can answer them quickly, but a naive one will invent experience, leak instructions, or render untrusted model output as HTML. The goal was an assistant that is useful and provably constrained to the documented record.",
    constraints: [
      "No invented employment, credential or metric claims; distinguish portfolio projects from employment.",
      "Works with no model configured, so the site never depends on a paid API to answer basic questions.",
      "Bounded cost: request size, output tokens, tool steps and per-client rate are all capped.",
      "No raw generated HTML; every rich block comes from a fixed component registry.",
    ],
    architecture:
      "Content lives in typed modules validated with Zod at build and test time. A service layer exposes read-only queries (profile, projects, experience, skill evidence, search) over that content and a BM25 index built from heading-level chunks. /api/chat validates the request, applies a per-client token bucket and a daily budget, retrieves public chunks, and then either streams a model answer via the Vercel AI SDK with up to four read-only tool steps, or streams a deterministic retrieval-only answer. Rich content is sent as `data-ui` parts whose props are re-validated on the client against a discriminated union before rendering. /api/mcp serves the same service layer over the official MCP TypeScript SDK's stateless Streamable HTTP transport.",
    diagramId: "assistant",
    decisions: [
      { decision: "Lexical BM25 retrieval over an in-memory index", alternatives: "PostgreSQL + pgvector hybrid search", rationale: "The public corpus is a few dozen chunks. An in-process index needs no database, has no per-query embedding cost and is fully deterministic in tests. The service interface allows swapping in pgvector if the corpus grows." },
      { decision: "UI components reference content by ID instead of carrying model-written facts", alternatives: "Let the model fill card text", rationale: "A ProjectCard receives only a slug; the title, summary and links are read from validated content. The model can choose what to show but cannot change what it says." },
      { decision: "Retrieval-only fallback mode", alternatives: "Disable chat without a key", rationale: "Keeps the feature useful in previews, tests and if the provider is down or the budget is exhausted." },
      { decision: "Stateless MCP transport", alternatives: "Stateful sessions", rationale: "All tools are read-only and idempotent, so per-request servers avoid session storage and work on serverless hosting." },
    ],
    implementation: [
      "Zod schemas for Profile, Experience, Education, Certification, Skill, Project, Evidence and ContactLink, with a content validation script in CI.",
      "Heading-level chunking with source IDs, URLs and content hashes; BM25 scoring with a public-visibility filter applied before ranking.",
      "Prompt-injection heuristics and policy routing for private-data, salary and fact-modification requests.",
      "Allowlisted generative UI registry: ProjectCard, ProjectComparison, SkillEvidence, ExperienceTimeline, ArchitectureDiagram, ResumeDownload, SourceList, ContactCTA, BenchmarkChart.",
      "Read-only MCP tools: get_profile, list_projects, get_project, search_experience, get_skill_evidence, get_resume.",
    ],
    testing: [
      "Unit tests for schemas, chunking, retrieval, rate limiting and UI block validation.",
      "An evaluation suite of 30+ questions covering supported facts, unsupported claims, prompt injection, private-data requests and tool failures, run against the retrieval-only responder in CI.",
      "Integration tests that call the MCP endpoint with an MCP client, including invalid inputs.",
    ],
    results: [
      "45 of 45 evaluation questions pass against the retrieval-only responder (supported facts, unsupported claims, prompt injection, private-data and sensitive requests, fact-modification attempts, unknowns and malformed input), with zero invented employers or credentials.",
      "MCP tools verified with the official MCP client in integration tests, including invalid slugs, oversized queries, unknown tools and a foreign Host header.",
      "Writing the evaluation suite exposed two real bugs before release: “Where does Milen work now?” was routed as a location question, and “private client repositories” slipped past the private-data filter. Both are fixed and covered by tests.",
    ],
    limitations: [
      "Rate limits and the daily budget are per server instance (in memory); a shared store such as Redis is needed for strict global limits.",
      "Injection detection is heuristic. The real protection is architectural: tools are read-only and the corpus is public.",
      "Model-mode answers are evaluated manually; the automated suite runs on the deterministic responder.",
    ],
    technologies: ["Next.js", "TypeScript", "Vercel AI SDK 7", "Zod", "MCP TypeScript SDK", "Vitest"],
    links: [
      { label: "Try the assistant", url: "/assistant" },
      { label: "Source code", url: REPO },
    ],
    visibility: "public",
    evidence: ["ev-repo"],
  },
  {
    slug: "webgpu-architecture",
    title: "WebGPU architecture visualization",
    summary:
      "An interactive 3D view of this portfolio's own architecture, rendered with Three.js WebGPURenderer, with layer toggles, simulated traffic and automatic fallback to WebGL2 or a static SVG diagram.",
    resumeLine: "Interactive 3D architecture view with Three.js WebGPURenderer, WebGL2 fallback, accessible SVG alternative and bounded GPU work.",
    status: "experimental",
    kind: "portfolio",
    dates: { start: "2026-11", end: null },
    role: "Sole designer and engineer",
    domains: ["Graphics", "Frontend"],
    problem:
      "Architecture diagrams are usually static images. An interactive model makes data flow easier to explore, but GPU features are unevenly supported and must never block access to the information.",
    constraints: [
      "Must not load graphics code on core routes such as the résumé.",
      "Must degrade to WebGL2, then to an accessible SVG and text description.",
      "Bounded GPU work: capped pixel ratio and particle count, paused when the tab is hidden.",
    ],
    architecture:
      "The lab route lazy-loads a client component that dynamically imports three/webgpu. WebGPURenderer selects a WebGPU backend when an adapter is available and otherwise falls back to its WebGL2 backend; if initialisation fails entirely the component shows the SVG diagram. Nodes and edges come from the same validated diagram data used by the case study pages, so the 3D view cannot drift from the documented architecture. Traffic particles are explicitly labelled as simulated.",
    diagramId: "site",
    decisions: [
      { decision: "Three.js WebGPURenderer", alternatives: "Raw WebGPU with hand-written WGSL", rationale: "Built-in WebGL2 fallback and scene management keep the demo small and maintainable." },
      { decision: "Diagram data shared with the SVG renderer", alternatives: "Separate hand-built 3D scene", rationale: "One source of truth: the accessible fallback and the 3D view always show the same components." },
    ],
    implementation: [
      "Capability detection via navigator.gpu and renderer backend inspection, reported in the UI.",
      "Layer toggles, a node inspector and a simulated-traffic switch.",
      "Resource disposal on unmount and a visibilitychange handler that pauses the render loop.",
    ],
    testing: ["End-to-end test that the lab page loads and always exposes the text summary and SVG fallback."],
    results: ["Renders through WebGPU, WebGL2 or the static fallback depending on the browser; the active backend is shown on the page."],
    limitations: [
      "Traffic is simulated, not real telemetry.",
      "Automated tests run in headless Chromium, which usually exercises the fallback path rather than WebGPU.",
    ],
    technologies: ["Three.js", "WebGPU", "WebGL2", "React", "SVG"],
    links: [
      { label: "Open the demo", url: "/lab/webgpu" },
      { label: "Source code", url: REPO },
    ],
    visibility: "public",
    evidence: ["ev-repo"],
  },
  {
    slug: "wasm-benchmark",
    title: "Rust and WebAssembly benchmark",
    summary:
      "The same 3×3 image convolution written in TypeScript and in Rust compiled to WebAssembly, verified to produce identical bytes, and measured in a worker on the visitor's own device.",
    resumeLine: "Image convolution in TypeScript and Rust compiled to WebAssembly, byte-identical output verified in CI, timed in a Web Worker.",
    status: "experimental",
    kind: "portfolio",
    dates: { start: "2026-11", end: null },
    role: "Sole designer and engineer",
    domains: ["Systems", "Frontend"],
    problem:
      "Claims that WebAssembly is faster are often based on unfair comparisons. This benchmark is designed to be auditable: same algorithm, same input, verified equal output, separated setup costs and reported variability.",
    constraints: [
      "Identical integer arithmetic in both kernels so outputs can be compared byte for byte.",
      "Runs in a Web Worker with cancellation and a bounded input size.",
      "Reports what was measured on this device only; no hardcoded results.",
    ],
    architecture:
      "A small Rust crate with no dependencies exports allocation and convolution functions over linear memory (no wasm-bindgen glue). The TypeScript kernel mirrors it line for line. A worker generates a deterministic image from a seeded PRNG, times module instantiation and data copy separately from steady-state kernel runs, warms up both kernels, collects repeated samples and returns medians and interquartile ranges.",
    diagramId: "wasm",
    decisions: [
      { decision: "Raw `extern \"C\"` exports instead of wasm-bindgen", alternatives: "wasm-bindgen + wasm-pack", rationale: "The interface is two functions over a byte buffer; raw exports keep the module tiny and the glue code fully readable." },
      { decision: "Integer convolution with clamping", alternatives: "Floating-point kernel", rationale: "Integer maths gives deterministic, byte-identical results across both implementations, which makes correctness checking exact." },
    ],
    implementation: [
      "Rust crate in crates/bench compiled for wasm32-unknown-unknown with opt-level 3 and LTO.",
      "Fixture tests that run both kernels on the same input in Node and compare output hashes.",
      "Median, IQR, min and max per kernel, plus one-time instantiation and copy costs.",
    ],
    testing: ["Vitest fixture test asserting byte-identical output from the TypeScript and WASM kernels.", "End-to-end test that runs the benchmark in a real browser worker and checks the equality result."],
    results: [
      "Byte-identical output from both implementations for all three kernels at four image sizes (1×1 to 257×129), checked in CI.",
      "The release WASM module is 17 KB with no JavaScript glue.",
      "Speed results vary by browser and device and are only shown after a visitor runs the benchmark; no figures are published here.",
    ],
    limitations: [
      "A single workload; results do not generalise to all code.",
      "Browser timers are coarsened for security, so very short runs are noisy.",
      "No SIMD in either implementation; both are scalar.",
    ],
    technologies: ["Rust", "WebAssembly", "TypeScript", "Web Workers"],
    links: [
      { label: "Run the benchmark", url: "/lab/wasm" },
      { label: "Source code", url: REPO },
    ],
    visibility: "public",
    evidence: ["ev-repo"],
  },
  {
    slug: "local-ai-search",
    title: "On-device semantic search",
    summary:
      "Semantic search over this portfolio that runs entirely in the browser with Transformers.js. The model downloads only after explicit consent, and the query is never sent to a server.",
    resumeLine: "Semantic search running fully in the browser with Transformers.js and ONNX Runtime; consent-gated download, queries never leave the device.",
    status: "experimental",
    kind: "portfolio",
    dates: { start: "2026-11", end: null },
    role: "Sole designer and engineer",
    domains: ["AI", "Frontend"],
    problem:
      "Many AI features send every keystroke to a remote API. For simple tasks such as semantic search, a small local model can do the job privately, if the download cost and device limits are handled honestly.",
    constraints: [
      "No download without explicit action; size shown up front; progress, cancel and retry.",
      "No silent cloud fallback; unsupported devices get a clear message.",
      "Inference in a worker with capped input length.",
    ],
    architecture:
      "A worker loads a pinned revision of a quantised all-MiniLM-L6-v2 feature-extraction pipeline with Transformers.js v4, preferring the WebGPU device and falling back to WASM. It embeds the public portfolio passages once, then embeds each query and ranks passages by cosine similarity. Network traffic is limited to model file downloads from Hugging Face; the ONNX runtime is self-hosted, so the content security policy needs no CDN and no blob: script access.",
    diagramId: "local-ai",
    decisions: [
      { decision: "all-MiniLM-L6-v2 (Apache-2.0), quantised", alternatives: "Larger embedding models", rationale: "About 23 MB for the quantised weights, a good speed and quality trade-off for short passages." },
      { decision: "Pinned model revision", alternatives: "Track main", rationale: "Reproducible behaviour; upstream changes cannot alter results silently." },
    ],
    implementation: [
      "Consent gate with size estimate, progress reporting, cancellation (worker termination) and retry.",
      "Device selection reported in the UI (WebGPU or WASM).",
      "Input capped at 256 characters; results show similarity scores.",
    ],
    testing: [
      "End-to-end test that the page makes no model request before consent.",
      "Manual browser run (headless Chromium): model loaded on the WASM backend, search returned ranked results, and the only external hosts contacted were Hugging Face's, with no POST requests.",
    ],
    results: ["Works offline after the first download (browser cache permitting). Similarity scores are shown so visitors can judge relevance themselves."],
    limitations: [
      "Model outputs can be inaccurate or biased; English only.",
      "First use downloads about 50 MB: roughly 23 MB of model weights plus a 27 MB WebAssembly runtime (uncompressed sizes).",
      "Indexing the 35 portfolio passages took 21.7 s on the WASM backend in a headless Chromium test run (Intel i7-8700); WebGPU devices should be faster but were not measured.",
    ],
    technologies: ["Transformers.js v4", "ONNX Runtime Web", "WebGPU", "Web Workers"],
    links: [
      { label: "Try local search", url: "/lab/local-ai" },
      { label: "Model card", url: "https://huggingface.co/Xenova/all-MiniLM-L6-v2" },
      { label: "Source code", url: REPO },
    ],
    visibility: "public",
    evidence: ["ev-repo"],
  },
  {
    slug: "portfolio-site",
    title: "Accessible, data-driven portfolio and résumé site",
    summary:
      "This website: a Next.js App Router site where every page, the résumé, its PDF export, the assistant and the MCP server are generated from one validated content layer, with accessibility, performance and correctness checked automatically.",
    resumeLine: "Next.js and TypeScript site generated from one Zod-validated content layer; zero axe violations on 14 routes, verified PDF export, works without JavaScript.",
    status: "live",
    kind: "portfolio",
    dates: { start: "2026-11", end: null },
    role: "Sole designer and engineer",
    domains: ["Frontend", "Backend", "DevOps"],
    problem:
      "A portfolio is usually a hand-edited page and a separate résumé file that drift apart. Facts get inflated, pages break on phones or for keyboard users, and nothing checks any of it. The goal was a site where content is entered once, checked automatically, and published consistently everywhere.",
    constraints: [
      "One source of truth for the site, the HTML and PDF résumé, the assistant corpus and the MCP tools.",
      "WCAG 2.2 AA: keyboard operation, visible focus, contrast in light and dark themes, reduced motion.",
      "Core content must work without JavaScript, AI, a GPU or a login.",
      "Heavy features (3D, WebAssembly, on-device models, chat) must not slow down the core pages.",
    ],
    architecture:
      "Content lives in typed modules validated with Zod plus cross-reference checks (every claim needs an evidence record; portfolio skills cannot claim employment). Pages are statically prerendered React Server Components with small client islands for theme, navigation state and the interactive demos, which load only on their own routes. The résumé is rendered from the same data and printed to a single-column PDF by headless Chromium, then verified by extracting its text. Tailwind CSS v4 design tokens drive light, dark and system themes.",
    diagramId: "site",
    decisions: [
      { decision: "Content as typed code validated at build time", alternatives: "A headless CMS or Markdown files", rationale: "Small content set, reviewed through pull requests; schema and integrity errors fail the build before anything is published." },
      { decision: "Résumé PDF printed from the HTML résumé", alternatives: "A separate PDF template or a DOCX file", rationale: "One layout to maintain, and the PDF can never disagree with the web page. Text extraction checks headings, order and page count." },
      { decision: "Native <details> for the mobile menu and query-string project filters", alternatives: "JavaScript-only menus and client-side filtering", rationale: "Navigation and filtering keep working when JavaScript fails or is disabled." },
    ],
    implementation: [
      "Next.js 16 App Router, React 19, TypeScript strict mode, Tailwind CSS v4.",
      "Security headers including a restrictive content security policy; self-hosted ONNX runtime so no CDN is needed.",
      "SEO: per-page metadata, canonical URLs, sitemap, robots policy, Open Graph image and JSON-LD (Person, WebSite, SoftwareSourceCode).",
      "GitHub Actions pipeline: content validation, lint, type check, unit and integration tests, build, PDF export check, end-to-end tests, dependency audit and secret scan.",
    ],
    testing: [
      "73 Playwright end-to-end tests on desktop and mobile profiles, including axe accessibility scans of 14 routes, a 320 px no-horizontal-scroll check on 11 routes and no-JavaScript checks.",
      "Unit and integration tests with Vitest for schemas, content integrity, search and API routes.",
    ],
    results: [
      "Zero axe violations (WCAG 2.x A and AA rules) on all 14 tested routes, on desktop and mobile.",
      "Lighthouse mobile lab scores (simulated throttling): Performance 92 on the home page (median of 3 runs), 99 on the résumé; Accessibility 100 and SEO 100 on all five audited routes; CLS 0.",
      "One-page US Letter résumé PDF with selectable text, generated and verified automatically.",
      "Deployed on Vercel; the full end-to-end suite also passes against the production URL.",
    ],
    limitations: [
      "No real-user (field) performance data yet; scores above are lab measurements.",
      "No manual screen-reader testing yet, and Safari and Firefox are not covered by the automated suite.",
    ],
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Zod", "Playwright", "axe-core", "GitHub Actions", "Vercel"],
    links: [
      { label: "Live site", url: "/" },
      { label: "Source code", url: REPO },
    ],
    visibility: "public",
    evidence: ["ev-repo"],
  },
] as const;

export const faqs = [
  { id: "faq-resume", question: "Where can I download the résumé?", answer: "The résumé is available as an accessible HTML page at /resume and as a PDF download from that page.", url: "/resume", visibility: "public" },
  { id: "faq-contact", question: "How can I contact Milen?", answer: "The preferred channel is LinkedIn (linkedin.com/in/milen-p-221656452). Code is on GitHub (github.com/milenpenkov).", url: "/contact", visibility: "public" },
  { id: "faq-availability", question: "Is Milen open to new roles?", answer: "Milen is open to frontend, backend, full-stack and AI engineering roles, remote or hybrid, based in Troyan, Bulgaria (EET, UTC+2).", url: "/contact", visibility: "public" },
  { id: "faq-portfolio-vs-work", question: "Are the lab projects professional work?", answer: "No. The portfolio site, assistant, WebGPU, WebAssembly and on-device AI projects were built for this portfolio to demonstrate capabilities. They are not part of Milen's employment history.", url: "/projects", visibility: "public" },
  { id: "faq-assistant", question: "What is this assistant?", answer: "It is an AI assistant, not Milen. It answers only from the public portfolio content and links to its sources. It cannot change any profile facts.", url: "/privacy", visibility: "public" },
] as const;
