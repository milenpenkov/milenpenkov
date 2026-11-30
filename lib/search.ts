import { corpus, type Chunk } from "./corpus";

const STOP = new Set(
  "a an and are as at be by can did do does for from has have he her his how i in is it its me milen milen's my of on or penkov she that the their them they this to was what when where which who why will with you your about tell any".split(" "),
);

/** Small synonym map so common recruiter phrasing hits the right chunks. */
const SYNONYMS: Record<string, string[]> = {
  job: ["employment", "role"], jobs: ["employment", "role"], work: ["employment"], worked: ["employment"], employer: ["employment", "company"], employers: ["employment", "company"],
  company: ["employment"], companies: ["employment"], career: ["employment"], experience: ["employment"],
  degree: ["education", "bachelor"], university: ["education"], studied: ["education"], study: ["education"],
  cert: ["certification"], certificate: ["certification"], certified: ["certification"], certifications: ["certification"],
  cv: ["résumé", "resume"], resume: ["résumé"], pdf: ["résumé", "download"],
  email: ["contact"], reach: ["contact"], hire: ["contact", "availability"], available: ["availability"],
  ai: ["ai-powered", "assistant", "llm", "model"], llm: ["model", "assistant"], ml: ["model", "inference"],
  backend: ["node.js", "python", "rest", "apis"], frontend: ["react", "typescript"], cloud: ["aws", "gcp"],
  gcp: ["google"], wasm: ["webassembly"], gpu: ["webgpu"], located: ["based"], location: ["based"], live: ["based"],
  timezone: ["time", "zone"], speak: ["languages"], language: ["languages"],
};

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}.+#-]+/gu, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOP.has(t));
}

function expand(tokens: string[]) {
  const out = [...tokens];
  for (const t of tokens) out.push(...(SYNONYMS[t] ?? []).flatMap(tokenize));
  return out;
}

interface Indexed { chunk: Chunk; tf: Map<string, number>; len: number }

export function createIndex(chunks: Chunk[]) {
  const docs: Indexed[] = chunks.map((chunk) => {
    const tokens = tokenize(`${chunk.title} ${chunk.heading} ${chunk.text}`);
    const tf = new Map<string, number>();
    tokens.forEach((t) => tf.set(t, (tf.get(t) ?? 0) + 1));
    return { chunk, tf, len: tokens.length };
  });
  const df = new Map<string, number>();
  docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) ?? 0) + 1)));
  const avg = docs.reduce((s, d) => s + d.len, 0) / Math.max(docs.length, 1);
  const N = docs.length;
  const k1 = 1.2, b = 0.75;

  return {
    size: N,
    search(query: string, limit = 5, filter?: (c: Chunk) => boolean) {
      const q = [...new Set(expand(tokenize(query.slice(0, 500))))];
      if (!q.length) return [];
      const scored = docs
        .filter((d) => !filter || filter(d.chunk))
        .map((d) => {
          let score = 0;
          for (const t of q) {
            const f = d.tf.get(t);
            if (!f) continue;
            const n = df.get(t) ?? 0;
            const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
            score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avg)));
          }
          return { chunk: d.chunk, score };
        })
        .filter((r) => r.score > 0)
        .sort((a, b2) => b2.score - a.score);
      return scored.slice(0, Math.max(1, Math.min(limit, 10)));
    },
  };
}

export const index = createIndex(corpus);
export type SearchResult = ReturnType<typeof index.search>[number];
