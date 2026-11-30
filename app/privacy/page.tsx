import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy", description: "What this site collects, which providers process data, and what runs on your device.", alternates: { canonical: "/privacy" } };

const SECTIONS = [
  { title: "Analytics and cookies", body: ["This site uses no analytics, advertising or tracking cookies. Your theme preference is stored in your browser's local storage and never sent anywhere."] },
  { title: "AI assistant", body: [
    "The assistant is an AI, not Milen. It answers only from the public portfolio content.",
    "When a model is configured, your messages (up to the last six turns of the conversation) and the retrieved public passages are sent to the model provider through the Vercel AI Gateway to generate an answer. Without a configured model, answers are produced on the server by a search-only responder and no third party is involved.",
    "Conversations are not stored by this site. Server logs record request metadata such as time, status and duration, not message content. Please don't share personal or confidential information in the chat.",
    "Requests are rate limited per client, and the site owner can switch the assistant off at any time.",
  ] },
  { title: "On-device AI demo", body: [
    "The local search demo downloads model files (about 23 MB) from Hugging Face and the ONNX runtime (about 27 MB) from this site, only after you click the download button. Hugging Face receives a normal file request from your browser.",
    "Your search text is processed in your browser and is never sent to this site or to any other server. There is no cloud fallback.",
  ] },
  { title: "WebGPU and WebAssembly demos", body: ["These run entirely in your browser. Benchmark results are kept in your browser's local storage so the assistant can display your own run; they are not uploaded."] },
  { title: "Microphone and camera", body: ["This site does not use your microphone or camera. Voice features are not enabled."] },
  { title: "MCP endpoint", body: ["The public MCP endpoint at /api/mcp exposes the same read-only public portfolio data as these pages. It is rate limited and stores nothing."] },
  { title: "Hosting", body: ["The site is served by its hosting provider, which may keep standard access logs (such as IP address and user agent) for security and operations according to its own policy."] },
];

export default function Privacy() {
  return (
    <>
      <PageHeader eyebrow="Privacy" title="Privacy and data" lede="Plain-language summary of what happens to your data on this site." />
      <Container className="max-w-3xl py-12">
        {SECTIONS.map((s) => (
          <section key={s.title} className="border-t border-line py-8 first:border-t-0 first:pt-0">
            <h2 className="font-serif text-xl font-semibold">{s.title}</h2>
            <div className="prose-body mt-3 text-muted">{s.body.map((p) => <p key={p}>{p}</p>)}</div>
          </section>
        ))}
        <p className="text-sm text-subtle">Last reviewed November 29, 2026.</p>
      </Container>
    </>
  );
}
