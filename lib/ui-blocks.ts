import { z } from "zod";

/**
 * Allowlisted generative-UI blocks. The model (or the retrieval responder) may only
 * choose a block type and reference existing content by ID; the renderer reads all
 * displayed facts from validated content. Unknown types and invalid props are rejected.
 */

const slug = z.string().regex(/^[a-z0-9-]{1,80}$/);
const shortText = z.string().trim().min(1).max(80);

export const UIBlock = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ProjectCard"), slug }),
  z.object({ type: z.literal("ProjectComparison"), slugs: z.array(slug).min(2).max(3) }),
  z.object({ type: z.literal("SkillEvidence"), skill: shortText }),
  z.object({ type: z.literal("ExperienceTimeline"), ids: z.array(slug).max(10).optional() }),
  z.object({ type: z.literal("ArchitectureDiagram"), id: z.enum(["site", "assistant", "wasm", "local-ai"]) }),
  z.object({ type: z.literal("ResumeDownload") }),
  z.object({ type: z.literal("SourceList"), sources: z.array(z.object({ title: z.string().max(120), url: z.string().max(300) })).min(1).max(6) }),
  z.object({ type: z.literal("ContactCTA") }),
  z.object({ type: z.literal("BenchmarkChart") }),
]);
export type UIBlock = z.infer<typeof UIBlock>;
export const UI_BLOCK_TYPES = UIBlock.options.map((o) => o.shape.type.value);

/** Accepts only https:// links or site-relative paths; everything else is dropped. */
export function safeHref(url: string): string | null {
  if (/^\/(?!\/)[\w\-./#?=&%]*$/.test(url)) return url;
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function parseBlock(input: unknown): UIBlock | null {
  const r = UIBlock.safeParse(input);
  return r.success ? r.data : null;
}
