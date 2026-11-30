import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { getProfile, getProjectDetail, getResume, getSkillEvidence, listProjects, searchExperience } from "@/lib/service";
import { SITE_URL } from "@/lib/content";
import { clientKey, createTokenBucket } from "./rate-limit";

/**
 * Public, read-only MCP server over stateless Streamable HTTP.
 * No mutation tools, no file or network access: every tool calls the shared
 * portfolio service, which only reads validated public content.
 */

export const MCP_TOOLS = ["get_profile", "list_projects", "get_project", "search_experience", "get_skill_evidence", "get_resume"] as const;

const ok = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }], structuredContent: data as Record<string, unknown> });
const fail = (message: string) => ({ content: [{ type: "text" as const, text: message }], isError: true });
const guard = <T,>(fn: () => T) => { try { return ok(fn()); } catch { return fail("Invalid input."); } };
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export function createPortfolioMcpServer() {
  const server = new McpServer({ name: "milenpenkov-portfolio", version: "1.0.0" }, { capabilities: { tools: {} } });

  server.registerTool("get_profile", { title: "Get profile", description: "Approved public headline, bio, location and contact links.", inputSchema: {}, annotations: readOnly },
    async () => guard(() => ({ profile: getProfile() })));

  server.registerTool("list_projects", {
    title: "List projects",
    description: "Public project summaries. Portfolio projects are demonstrations, not employment work.",
    inputSchema: {
      domain: z.enum(["AI", "Frontend", "Backend", "Systems", "Graphics", "DevOps"]).optional(),
      technology: z.string().max(60).optional(),
      limit: z.number().int().min(1).max(20).optional(),
    },
    annotations: readOnly,
  }, async (args) => guard(() => ({ projects: listProjects(args) })));

  server.registerTool("get_project", { title: "Get project", description: "Detailed public case study by slug.", inputSchema: { slug: z.string().regex(/^[a-z0-9-]{1,80}$/) }, annotations: readOnly },
    async ({ slug }) => { const p = getProjectDetail(slug); return p ? ok({ project: p }) : fail(`No public project with slug "${slug}".`); });

  server.registerTool("search_experience", { title: "Search experience", description: "Search verified employment and education entries.", inputSchema: { query: z.string().min(1).max(200), limit: z.number().int().min(1).max(10).optional() }, annotations: readOnly },
    async ({ query, limit }) => guard(() => searchExperience(query, limit ?? 5)));

  server.registerTool("get_skill_evidence", { title: "Get skill evidence", description: "Evidence-backed links for a skill, distinguishing professional use from portfolio demonstrations.", inputSchema: { skill: z.string().min(1).max(80) }, annotations: readOnly },
    async ({ skill }) => guard(() => getSkillEvidence(skill)));

  server.registerTool("get_resume", { title: "Get résumé", description: "Public résumé URLs and version.", inputSchema: { format: z.enum(["html", "pdf", "any"]).optional() }, annotations: readOnly },
    async ({ format }) => guard(() => getResume(format ?? "any")));

  return server;
}

const limiter = createTokenBucket({ capacity: 30, refillPerMinute: 30 });

export async function handleMcp(req: Request): Promise<Response> {
  if (process.env.MCP_ENABLED === "false") return Response.json({ error: "MCP endpoint disabled." }, { status: 503 });
  if (req.method === "POST") {
    const len = Number(req.headers.get("content-length") ?? "0");
    if (len > 32_000) return Response.json({ error: "Request too large." }, { status: 413 });
  }
  const rl = limiter.take(clientKey(req));
  if (!rl.ok) return Response.json({ error: "Rate limited." }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } });

  const host = new URL(SITE_URL).host;
  const allowedHosts = [host, "localhost", "127.0.0.1"].flatMap((h) => [h, ...[3000, 3100, 4173].map((p) => `${h}:${p}`)]);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
    enableDnsRebindingProtection: true,
    allowedHosts: [...new Set([...allowedHosts, ...(process.env.VERCEL_URL ? [process.env.VERCEL_URL] : [])])],
    allowedOrigins: [SITE_URL, "http://localhost:3000", "http://localhost:3100"],
  });
  const server = createPortfolioMcpServer();
  await server.connect(transport);
  try {
    return await transport.handleRequest(req);
  } finally {
    // Stateless: one server per request.
    queueMicrotask(() => { void server.close(); });
  }
}
