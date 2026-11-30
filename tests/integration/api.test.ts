import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { handleChat } from "@/server/assistant/handler";
import { handleMcp, MCP_TOOLS } from "@/server/mcp";

const chat = (body: unknown, headers: Record<string, string> = {}) =>
  handleChat(new Request("http://localhost:3100/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 250)}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));
const userMsg = (text: string) => ({ messages: [{ id: "1", role: "user", parts: [{ type: "text", text }] }] });

async function readStream(res: Response) {
  const raw = await res.text();
  const events = raw.split("\n").filter((l) => l.startsWith("data: ") && l !== "data: [DONE]").map((l) => JSON.parse(l.slice(6)));
  return {
    text: events.filter((e) => e.type === "text-delta").map((e) => e.delta).join(""),
    ui: events.filter((e) => e.type === "data-ui").map((e) => e.data),
    events,
  };
}

describe("/api/chat", () => {
  it("streams a retrieval-only answer with sources and UI blocks", async () => {
    const res = await chat(userMsg("Where can I download the résumé?"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-assistant-mode")).toBe("retrieval");
    const { text, ui } = await readStream(res);
    expect(text).toMatch(/PDF/);
    expect(ui.map((b) => b.type)).toContain("ResumeDownload");
    expect(ui.map((b) => b.type)).toContain("SourceList");
  });

  it("rejects malformed requests", async () => {
    expect((await chat("not json")).status).toBe(400);
    expect((await chat({ messages: [] })).status).toBe(400);
    expect((await chat({ messages: [{ role: "system", parts: [] }] })).status).toBe(400);
    expect((await chat({ messages: [{ role: "assistant", parts: [{ type: "text", text: "hi" }] }] })).status).toBe(400);
    const wrongType = await handleChat(new Request("http://x/api/chat", { method: "POST", headers: { "content-type": "text/plain" }, body: "x" }));
    expect(wrongType.status).toBe(415);
  });

  it("rejects oversized input", async () => {
    expect((await chat(userMsg("a".repeat(1001)))).status).toBe(413);
    expect((await chat("x".repeat(70_000))).status).toBe(413);
  });

  it("rate limits a single client", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 12; i++) {
      const r = await chat(userMsg("hello"), { "x-forwarded-for": "192.0.2.1" });
      statuses.push(r.status);
      await r.text();
    }
    expect(statuses).toContain(429);
  });

  it("can be disabled with the kill switch", async () => {
    process.env.ASSISTANT_ENABLED = "false";
    try { expect((await chat(userMsg("hi"))).status).toBe(503); } finally { delete process.env.ASSISTANT_ENABLED; }
  });
});

describe("/api/mcp", () => {
  let client: Client;
  beforeAll(async () => {
    client = new Client({ name: "test-client", version: "1.0.0" });
    const transport = new StreamableHTTPClientTransport(new URL("http://localhost:3100/api/mcp"), {
      fetch: async (url, init) => {
        const headers = new Headers(init?.headers);
        headers.set("host", "localhost:3100");
        return handleMcp(new Request(url, { ...init, headers }));
      },
    });
    await client.connect(transport);
  });
  afterAll(async () => { await client.close(); });

  it("lists exactly the read-only tools", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([...MCP_TOOLS].sort());
    for (const t of tools) expect(t.annotations?.readOnlyHint).toBe(true);
  });

  it("returns structured, sourced profile data", async () => {
    const r = await client.callTool({ name: "get_profile", arguments: {} });
    const sc = r.structuredContent as { profile: { name: string; sources: unknown[] } };
    expect(sc.profile.name).toBe("Milen Penkov");
    expect(sc.profile.sources.length).toBeGreaterThan(0);
  });

  it("gets a project and labels it as a portfolio project", async () => {
    const r = await client.callTool({ name: "get_project", arguments: { slug: "wasm-benchmark" } });
    expect(JSON.stringify(r.structuredContent)).toMatch(/not employment work/);
  });

  it("handles invalid input without leaking internals", async () => {
    const bad = await client.callTool({ name: "get_project", arguments: { slug: "../../etc" } });
    expect(bad.isError).toBe(true);
    const missing = await client.callTool({ name: "get_project", arguments: { slug: "nope" } });
    expect(missing.isError).toBe(true);
    const tooLong = await client.callTool({ name: "search_experience", arguments: { query: "x".repeat(500) } });
    expect(tooLong.isError).toBe(true);
    await expect(client.callTool({ name: "delete_profile", arguments: {} })).resolves.toMatchObject({ isError: true });
  });

  it("returns skill evidence that distinguishes portfolio from employment", async () => {
    const r = await client.callTool({ name: "get_skill_evidence", arguments: { skill: "WebAssembly" } });
    expect(JSON.stringify(r.structuredContent)).toMatch(/"context": ?"portfolio"/);
  });

  it("rejects requests from a foreign Host header (DNS rebinding protection)", async () => {
    const res = await handleMcp(new Request("http://evil.example/api/mcp", {
      method: "POST",
      headers: { host: "evil.example", "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    }));
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});
