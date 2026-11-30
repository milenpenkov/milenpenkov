/// <reference lib="webworker" />
import { checksum, convolveTS, instantiateBench, KERNELS, makeImage, prepareWasm, stats } from "@/lib/bench/convolve";

export type BenchJob = { type: "run"; size: number; samples: number; warmup: number; kernel: keyof typeof KERNELS };
export type BenchMessage =
  | { type: "progress"; phase: string; done: number; total: number }
  | { type: "result"; result: BenchResult }
  | { type: "error"; message: string };
export interface BenchResult {
  size: number; kernel: string; samples: number; warmup: number;
  instantiateMs: number; copyMs: number;
  ts: ReturnType<typeof stats>; wasm: ReturnType<typeof stats>;
  equal: boolean; checksumTs: string; checksumWasm: string;
}

const MAX_SIZE = 2048;
const post = (m: BenchMessage) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m);

self.onmessage = async (e: MessageEvent<BenchJob>) => {
  try {
    const job = e.data;
    if (job?.type !== "run") return;
    const size = Math.min(Math.max(64, Math.floor(job.size)), MAX_SIZE);
    const samples = Math.min(Math.max(3, Math.floor(job.samples)), 50);
    const warmup = Math.min(Math.max(0, Math.floor(job.warmup)), 10);
    const kernel = KERNELS[job.kernel] ?? KERNELS.blur;
    const total = 2 * (warmup + samples);
    let done = 0;
    const tick = (phase: string) => post({ type: "progress", phase, done: ++done, total });

    const img = makeImage(size, size);

    // One-time costs, reported separately from steady-state runs.
    const bytes = await (await fetch("/wasm/bench.wasm")).arrayBuffer();
    let t = performance.now();
    const mod = await instantiateBench(bytes);
    const instantiateMs = performance.now() - t;
    t = performance.now();
    const runner = prepareWasm(mod, img, size, size);
    const copyMs = performance.now() - t;

    const out = new Uint8Array(size * size);
    for (let i = 0; i < warmup; i++) { convolveTS(img, out, size, size, kernel); tick("Warm-up (TypeScript)"); }
    for (let i = 0; i < warmup; i++) { runner.run(kernel); tick("Warm-up (WASM)"); }

    // Interleave samples so thermal/scheduler drift affects both equally.
    const tsS: number[] = [], wasmS: number[] = [];
    for (let i = 0; i < samples; i++) {
      t = performance.now(); convolveTS(img, out, size, size, kernel); tsS.push(performance.now() - t); tick("Measuring TypeScript");
      t = performance.now(); runner.run(kernel); wasmS.push(performance.now() - t); tick("Measuring WASM");
    }
    const wasmOut = runner.output();
    runner.free();
    const equal = wasmOut.length === out.length && wasmOut.every((v, i) => v === out[i]);
    post({ type: "result", result: { size, kernel: kernel.name, samples, warmup, instantiateMs, copyMs, ts: stats(tsS), wasm: stats(wasmS), equal, checksumTs: checksum(out), checksumWasm: checksum(wasmOut) } });
  } catch (err) {
    post({ type: "error", message: err instanceof Error ? err.message : "Benchmark failed." });
  }
};
