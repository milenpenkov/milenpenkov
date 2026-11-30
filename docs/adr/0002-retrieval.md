# ADR 0002: In-process BM25 retrieval instead of pgvector

Date: 2026-11-29 · Status: accepted

## Context

The brief suggests PostgreSQL + pgvector hybrid search, "start with simple static retrieval if
corpus is tiny". The public corpus is 35 chunks (profile, two employment entries, education,
skills, four case studies × five sections, FAQs).

## Decision

Build the corpus at module load from validated content and search it with BM25 plus a small
synonym map (`lib/search.ts`). Each chunk carries a source ID, URL, category
(`employment` / `portfolio` / …) and content hash. The public-visibility filter is applied before
indexing.

## Consequences

- No database to provision, no embedding cost, deterministic results in tests.
- Re-indexing is automatic and idempotent: the index is rebuilt from content on every deploy.
- Weak on paraphrase. The model-mode assistant compensates with its `search_portfolio` tool;
  the on-device demo shows semantic search separately.
- **Revisit when** the corpus exceeds a few hundred chunks or private/admin content is added.
  The service interface (`searchPortfolio`) is the swap point for a pgvector implementation.
