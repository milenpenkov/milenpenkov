import type { Metadata } from "next";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { Container, PageHeader, TextLink } from "@/components/ui";
import { SceneLoader } from "@/features/lab/webgpu/scene-loader";
import { getDiagram } from "@/lib/content";

export const metadata: Metadata = { title: "WebGPU architecture visualization", description: "Interactive WebGPU view of this site's architecture with WebGL2 and SVG fallbacks.", alternates: { canonical: "/lab/webgpu" } };

export default function WebGPUPage() {
  const d = getDiagram("site")!;
  return (
    <>
      <PageHeader eyebrow="Lab · Graphics" title="WebGPU architecture visualization" lede={<>The components and connections come from the same data as the diagram below. Click a box or use the component list to inspect it. <TextLink href="/projects/webgpu-architecture">Case study</TextLink></>} />
      <Container className="space-y-10 py-10">
        <SceneLoader diagram={d} />
        <section aria-labelledby="static">
          <h2 id="static" className="mb-4 font-serif text-xl font-semibold">Static diagram and text summary</h2>
          <ArchitectureDiagram diagram={d} />
        </section>
      </Container>
    </>
  );
}
