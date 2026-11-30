import { createUIMessageStream, createUIMessageStreamResponse, isStepCount, streamText, tool, type UIMessage, type UIMessageStreamWriter } from "ai";
import { z } from "zod";
import { getProjectDetail, getSkillEvidence, listProjects, searchExperience, searchPortfolio } from "@/lib/service";
import { index } from "@/lib/search";
import { parseBlock, UIBlock } from "@/lib/ui-blocks";
import { clientKey, createConcurrencyLimit, createDailyBudget, createTokenBucket } from "@/server/rate-limit";
import { classify, SYSTEM_INSTRUCTIONS } from "./policy";
import { respond } from "./retrieval-responder";

export type AssistantMessage = UIMessage<{ mode: "model" | "retrieval" }, { ui: UIBlock; notice: { message: string } }>;

const env = (k: string, d: string) => process.env[k] ?? d;
const MAX_INPUT_CHARS = 1000;
const MAX_HISTORY = 6;

/** Request schema: only the last text parts are kept; everything else is discarded. */
const Body = z.object({
  messages: z
    .array(z.object({
      id: z.string().max(100).optional(),
      role: z.enum(["user", "assistant"]),
      parts: z.array(z.looseObject({ type: z.string().max(40) })).max(40),
    }))
    .min(1)
    .max(40),
});

const limiter = createTokenBucket({ capacity: Number(env("ASSISTANT_RATE_LIMIT_PER_MINUTE", "8")), refillPerMinute: Number(env("ASSISTANT_RATE_LIMIT_PER_MINUTE", "8")) });
const budget = createDailyBudget({ max: Number(env("ASSISTANT_MAX_REQUESTS_PER_DAY", "500")) });
const concurrency = createConcurrencyLimit(20);

const json = (status: number, error: string, headers: Record<string, string> = {}) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store", ...headers } });

function textOf(parts: { type: string; [k: string]: unknown }[]) {
  return parts.filter((p) => p.type === "text" && typeof p.text === "string").map((p) => p.text as string).join("\n").trim();
}

export async function handleChat(req: Request): Promise<Response> {
  if (env("ASSISTANT_ENABLED", "true") === "false") return json(503, "The assistant is currently disabled.");
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return json(415, "Expected application/json.");
  const raw = await req.text();
  if (raw.length > 64_000) return json(413, "Request too large.");

  let body: z.infer<typeof Body>;
  try { body = Body.parse(JSON.parse(raw)); } catch { return json(400, "Invalid request."); }

  const history = body.messages.slice(-MAX_HISTORY).map((m) => ({ role: m.role, text: textOf(m.parts).slice(0, MAX_INPUT_CHARS) })).filter((m) => m.text);
  const last = history.at(-1);
  if (!last || last.role !== "user") return json(400, "The last message must be a user message.");
  if (textOf(body.messages.at(-1)!.parts).length > MAX_INPUT_CHARS) return json(413, `Messages are limited to ${MAX_INPUT_CHARS} characters.`);

  const rl = limiter.take(clientKey(req));
  if (!rl.ok) return json(429, "Too many requests. Please wait a moment.", { "Retry-After": String(rl.retryAfterSeconds) });
  const release = concurrency.acquire();
  if (!release) return json(503, "The assistant is busy. Please try again shortly.", { "Retry-After": "5" });

  const route = classify(last.text);
  const modelConfigured = Boolean(process.env.AI_GATEWAY_API_KEY);
  const useModel = modelConfigured && route.kind === "answer" && budget.take();

  const stream = createUIMessageStream<AssistantMessage>({
    execute: async ({ writer }) => {
      try {
        if (!useModel) {
          writeRetrievalAnswer(writer, last.text, modelConfigured && route.kind === "answer" ? "The daily AI budget is used up, so this answer comes from search only." : undefined);
          return;
        }
        await streamModelAnswer(writer, history, req.signal);
      } finally {
        release();
      }
    },
    onError: () => "The assistant hit a problem. You can try again, or browse the Projects, Experience and Résumé pages directly.",
  });
  return createUIMessageStreamResponse({ stream, headers: { "Cache-Control": "no-store", "X-Assistant-Mode": useModel ? "model" : "retrieval" } });
}

function writeRetrievalAnswer(writer: UIMessageStreamWriter<AssistantMessage>, question: string, notice?: string) {
  const a = respond(question);
  writer.write({ type: "start", messageMetadata: { mode: "retrieval" } });
  if (notice) writer.write({ type: "data-notice", data: { message: notice } });
  const id = "t0";
  writer.write({ type: "text-start", id });
  // Stream in word-sized deltas so the UI behaves the same in both modes.
  for (const piece of a.text.match(/\S+\s*/g) ?? []) writer.write({ type: "text-delta", id, delta: piece });
  writer.write({ type: "text-end", id });
  a.blocks.forEach((b, i) => writer.write({ type: "data-ui", id: `ui-${i}`, data: b }));
}

async function streamModelAnswer(writer: UIMessageStreamWriter<AssistantMessage>, history: { role: "user" | "assistant"; text: string }[], signal: AbortSignal) {
  const question = history.at(-1)!.text;
  const context = index.search(question, 6).map((h) => `<doc id="${h.chunk.id}" category="${h.chunk.category}" url="${h.chunk.url}" title="${h.chunk.title}: ${h.chunk.heading}">\n${h.chunk.text}\n</doc>`).join("\n");
  let uiCount = 0;
  const safe = <T,>(fn: () => T) => { try { return fn(); } catch { return { error: "Invalid input." }; } };

  const result = streamText({
    model: env("AI_MODEL", "anthropic/claude-haiku-5.5"),
    instructions: `${SYSTEM_INSTRUCTIONS}\n\n<context>\n${context || "(no matching documents)"}\n</context>`,
    messages: history.map((m) => ({ role: m.role, content: m.text })),
    maxOutputTokens: 2000,
    temperature: 0.2,
    stopWhen: isStepCount(5),
    abortSignal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
    maxRetries: 1,
    tools: {
      search_portfolio: tool({
        description: "Search the public portfolio content. Returns passages with URLs.",
        inputSchema: z.object({ query: z.string().min(1).max(200) }),
        execute: async ({ query }) => safe(() => searchPortfolio(query, 5)),
      }),
      list_projects: tool({
        description: "List public portfolio projects.",
        inputSchema: z.object({ domain: z.enum(["AI", "Frontend", "Backend", "Systems", "Graphics", "DevOps"]).optional() }),
        execute: async (input) => safe(() => listProjects({ ...input, limit: 10 })),
      }),
      get_project: tool({
        description: "Get a project case study by slug.",
        inputSchema: z.object({ slug: z.string().max(80) }),
        execute: async ({ slug }) => safe(() => getProjectDetail(slug) ?? { error: "No such project." }),
      }),
      search_experience: tool({
        description: "Search verified employment and education history.",
        inputSchema: z.object({ query: z.string().min(1).max(200) }),
        execute: async ({ query }) => safe(() => searchExperience(query, 5)),
      }),
      get_skill_evidence: tool({
        description: "Get evidence for a skill, separating professional use from portfolio demonstrations.",
        inputSchema: z.object({ skill: z.string().min(1).max(80) }),
        execute: async ({ skill }) => safe(() => getSkillEvidence(skill)),
      }),
      show_ui: tool({
        description: `Display an allowlisted UI block next to the answer. Types: ProjectCard{slug}, ProjectComparison{slugs[2-3]}, SkillEvidence{skill}, ExperienceTimeline{}, ArchitectureDiagram{id: site|assistant|wasm|local-ai}, ResumeDownload{}, SourceList{sources:[{title,url}]}, ContactCTA{}, BenchmarkChart{}.`,
        inputSchema: z.object({ block: z.record(z.string(), z.unknown()) }),
        execute: async ({ block }) => {
          const b = parseBlock(block);
          if (!b) return { shown: false, error: "Unknown block type or invalid props." };
          if (uiCount >= 6) return { shown: false, error: "UI block limit reached." };
          writer.write({ type: "data-ui", id: `ui-${uiCount++}`, data: b });
          return { shown: true };
        },
      }),
    },
  });

  writer.merge(result.toUIMessageStream({ messageMetadata: ({ part }) => (part.type === "start" ? { mode: "model" as const } : undefined) }));
}
