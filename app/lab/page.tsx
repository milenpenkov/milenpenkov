import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader, Tag } from "@/components/ui";

export const metadata: Metadata = { title: "Engineering lab", description: "Independent browser demos: WebGPU visualization, Rust/WebAssembly benchmark and on-device AI.", alternates: { canonical: "/lab" } };

const DEMOS = [
  { href: "/lab/webgpu", title: "WebGPU architecture visualization", body: "Interactive 3D view of this site's architecture with layer toggles and simulated traffic.", needs: "GPU recommended · falls back to WebGL2 or a static diagram", cost: "Graphics code loads on that page only" },
  { href: "/lab/wasm", title: "Rust and WebAssembly benchmark", body: "The same image convolution in TypeScript and Rust/WASM, verified equal, measured on your device.", needs: "Any modern browser · runs in a worker", cost: "17 KB WASM module · CPU-intensive while running" },
  { href: "/lab/local-ai", title: "On-device semantic search", body: "Search this portfolio with an embedding model that runs entirely in your browser.", needs: "WebGPU or WebAssembly · download only after you consent", cost: "About 50 MB on first use (23 MB model + 27 MB runtime), then cached" },
  { href: "/assistant", title: "Grounded portfolio assistant", body: "Streaming assistant with sources and allowlisted UI components; also exposed via MCP.", needs: "Any browser with JavaScript", cost: "Server-side; rate limited" },
];

export default function Lab() {
  return (
    <>
      <PageHeader eyebrow="Lab" title="Engineering lab" lede="Independent demonstrations that run in your browser. Each loads only on its own page, explains what it needs, and degrades gracefully. They are portfolio projects, not employment work." />
      <Container className="py-12">
        <ul className="grid gap-5 md:grid-cols-2">
          {DEMOS.map((d) => (
            <li key={d.href} className="relative flex flex-col rounded-xl border border-line bg-elev p-6 hover:border-line-strong">
              <h2 className="font-serif text-xl font-semibold"><Link href={d.href} className="after:absolute after:inset-0">{d.title}</Link></h2>
              <p className="mt-2 flex-1 text-muted">{d.body}</p>
              <div className="mt-4 flex flex-wrap gap-2"><Tag>{d.needs}</Tag><Tag>{d.cost}</Tag></div>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
