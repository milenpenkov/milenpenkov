import type { Metadata } from "next";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { Container, PageHeader, TextLink } from "@/components/ui";
import { Benchmark } from "@/features/lab/wasm/benchmark";
import { getDiagram } from "@/lib/content";

export const metadata: Metadata = { title: "Rust and WebAssembly benchmark", description: "The same convolution in TypeScript and Rust/WASM, verified equal and measured on your device.", alternates: { canonical: "/lab/wasm" } };

export default function WasmPage() {
  return (
    <>
      <PageHeader eyebrow="Lab · Systems" title="Rust and WebAssembly benchmark" lede={<>A 3×3 integer convolution implemented line for line in TypeScript and in Rust compiled to WebAssembly. Both outputs are checked byte for byte. Numbers are measured on your device when you click Run; none are pre-filled. <TextLink href="/projects/wasm-benchmark">Case study</TextLink></>} />
      <Container className="space-y-10 py-10">
        <Benchmark />
        <section aria-labelledby="method" className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 id="method" className="font-serif text-xl font-semibold">Method</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
              <li>Input: a deterministic grayscale image from a seeded PRNG (seed 42).</li>
              <li>Both kernels use the same integer arithmetic, clamp-to-edge borders and 0–255 clamping.</li>
              <li>Module instantiation and the one-time input copy into WASM memory are timed separately.</li>
              <li>Three warm-up runs per implementation, then interleaved samples; median and interquartile range reported.</li>
              <li>Runs in a Web Worker; Cancel terminates it immediately.</li>
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold">Caveats</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
              <li>One workload only; it says nothing general about WebAssembly versus JavaScript.</li>
              <li>Modern JIT compilers optimise simple typed-array loops very well, so the gap can be small or reversed.</li>
              <li>Browsers coarsen timers; small images give noisy results.</li>
              <li>Neither version uses SIMD or threads.</li>
            </ul>
          </div>
        </section>
        <ArchitectureDiagram diagram={getDiagram("wasm")!} />
      </Container>
    </>
  );
}
