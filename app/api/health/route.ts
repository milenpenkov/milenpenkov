import { corpus } from "@/lib/corpus";
import { RESUME_VERSION } from "@/lib/content";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    {
      status: "ok",
      resumeVersion: RESUME_VERSION,
      corpusChunks: corpus.length,
      assistant: process.env.ASSISTANT_ENABLED === "false" ? "disabled" : process.env.AI_GATEWAY_API_KEY ? "model" : "retrieval-only",
      mcp: process.env.MCP_ENABLED === "false" ? "disabled" : "enabled",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
