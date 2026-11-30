# Public MCP server

Endpoint: `https://<your-domain>/api/mcp` · Transport: Streamable HTTP (stateless, JSON responses) ·
Protocol version: `2025-11-25` (MCP TypeScript SDK 1.32.2) · Auth: none (read-only public data) ·
Rate limit: 30 requests per minute per client.

## Tools

All tools are annotated `readOnlyHint: true`, `destructiveHint: false`, `openWorldHint: false`.

| Tool | Input | Returns |
|---|---|---|
| `get_profile` | none | headline, bio, location, languages, public contact links, sources |
| `list_projects` | `domain?`, `technology?` (≤ 60 chars), `limit?` (1–20) | project summaries with URLs |
| `get_project` | `slug` (`[a-z0-9-]{1,80}`) | full case study, with a note when it is a portfolio project |
| `search_experience` | `query` (≤ 200 chars), `limit?` (1–10) | matching employment entries with sources |
| `get_skill_evidence` | `skill` (≤ 80 chars) | `professional` vs `portfolio` context, employers, projects, sources |
| `get_resume` | `format?` (`html` / `pdf` / `any`) | résumé URLs and version |

## Client setup

Claude Code:

```bash
claude mcp add --transport http milen-portfolio https://<your-domain>/api/mcp
```

Any client with a JSON config (Claude Desktop, Cursor, VS Code and similar):

```json
{
  "mcpServers": {
    "milen-portfolio": { "type": "http", "url": "https://<your-domain>/api/mcp" }
  }
}
```

MCP Inspector:

```bash
npx @modelcontextprotocol/inspector
# Transport: Streamable HTTP, URL: http://localhost:3000/api/mcp
```

## Raw HTTP example

```bash
curl -s http://localhost:3000/api/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_skill_evidence","arguments":{"skill":"Rust"}}}'
```

## Host and origin checks

DNS-rebinding protection is on. Allowed `Host` values are the host of `NEXT_PUBLIC_SITE_URL`,
`VERCEL_URL`, and `localhost`/`127.0.0.1` on ports 3000, 3100 and 4173. **If you deploy to a new
domain, set `NEXT_PUBLIC_SITE_URL`** or MCP requests will be rejected with an error.

Tested in `tests/integration/api.test.ts` with the official MCP client: tool listing, structured
results, invalid slugs, oversized input, unknown tools and a foreign `Host` header.
