import type { Metadata } from "next";
import { Container, PageHeader, TextLink } from "@/components/ui";
import { LocalSearch } from "@/features/lab/local-ai/local-search";
import { corpus } from "@/lib/corpus";

export const metadata: Metadata = { title: "On-device semantic search", description: "Semantic search over this portfolio that runs entirely in your browser.", alternates: { canonical: "/lab/local-ai" } };

export default function LocalAIPage() {
  const passages = corpus.map((c) => ({ id: c.id, title: `${c.title}: ${c.heading}`, url: c.url, text: c.text }));
  return (
    <>
      <PageHeader eyebrow="Lab · On-device AI" title="On-device semantic search" lede={<>Search this portfolio by meaning rather than keywords, using a small embedding model running in your browser with Transformers.js. <TextLink href="/projects/local-ai-search">Case study</TextLink></>} />
      <Container className="grid gap-10 py-10 lg:grid-cols-[2fr_1fr]">
        <LocalSearch passages={passages} />
        <aside className="space-y-5 text-sm text-muted">
          <div>
            <h2 className="font-semibold text-fg">Model</h2>
            <p className="mt-1"><TextLink href="https://huggingface.co/Xenova/all-MiniLM-L6-v2">all-MiniLM-L6-v2</TextLink> (ONNX, 8-bit quantised), Apache-2.0, revision pinned to <code className="font-mono text-xs">751bff3</code>.</p>
          </div>
          <div>
            <h2 className="font-semibold text-fg">Privacy</h2>
            <p className="mt-1">Only model files are downloaded. Your query is embedded in a worker on this device; there is no server call and no cloud fallback.</p>
          </div>
          <div>
            <h2 className="font-semibold text-fg">Limitations</h2>
            <p className="mt-1">English only. Results can be inaccurate or reflect biases in the model&apos;s training data. Scores are shown so you can judge relevance.</p>
          </div>
        </aside>
      </Container>
    </>
  );
}
