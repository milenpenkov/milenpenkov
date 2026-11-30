/// <reference lib="webworker" />
import { env, pipeline, type FeatureExtractionPipeline } from "@huggingface/transformers";

/**
 * On-device semantic search. The only network traffic is the model file download
 * (Hugging Face) and the ONNX runtime files. Queries and passages never leave the device.
 */

export const MODEL_ID = "Xenova/all-MiniLM-L6-v2";
export const MODEL_REVISION = "751bff37182d3f1213fa05d7196b954e230abad9";
export const MAX_QUERY = 256;

export type LocalAIJob =
  | { type: "load"; passages: { id: string; title: string; url: string; text: string }[] }
  | { type: "query"; text: string };
export type LocalAIMessage =
  | { type: "progress"; file: string; loaded: number; total: number }
  | { type: "ready"; device: "webgpu" | "wasm"; passages: number; ms: number }
  | { type: "results"; query: string; ms: number; results: { id: string; title: string; url: string; text: string; score: number }[] }
  | { type: "error"; message: string };

env.allowLocalModels = false;
// Self-hosted ONNX Runtime (copied from node_modules by scripts/copy-wasm.mjs) so the strict
// CSP needs no CDN and no blob: script imports. useWasmCache=false makes ORT import the
// same-origin module directly instead of re-wrapping it in a blob URL.
env.useWasmCache = false;
if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.wasmPaths = { mjs: "/ort/ort-wasm-simd-threaded.asyncify.mjs", wasm: "/ort/ort-wasm-simd-threaded.asyncify.wasm" };
}

const post = (m: LocalAIMessage) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m);
let extractor: FeatureExtractionPipeline | null = null;
let passages: { id: string; title: string; url: string; text: string }[] = [];
let vectors: Float32Array[] = [];

async function hasWebGPU() {
  try {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
    return Boolean(gpu && (await gpu.requestAdapter()));
  } catch { return false; }
}

async function embed(texts: string[]) {
  const out = await extractor!(texts, { pooling: "mean", normalize: true });
  const dim = out.dims.at(-1)!;
  const data = out.data as Float32Array;
  return texts.map((_, i) => data.slice(i * dim, (i + 1) * dim));
}

const dot = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]! * b[i]!; return s; };

self.onmessage = async (e: MessageEvent<LocalAIJob>) => {
  const job = e.data;
  try {
    if (job.type === "load") {
      const t = performance.now();
      const progress_callback = (p: { status: string; file?: string; loaded?: number; total?: number }) => {
        if (p.status === "progress" && p.file) post({ type: "progress", file: p.file, loaded: p.loaded ?? 0, total: p.total ?? 0 });
      };
      let device: "webgpu" | "wasm" = (await hasWebGPU()) ? "webgpu" : "wasm";
      try {
        extractor = await pipeline("feature-extraction", MODEL_ID, { revision: MODEL_REVISION, device, dtype: "q8", progress_callback });
      } catch (err) {
        if (device === "wasm") throw new Error(`Could not load the model: ${err instanceof Error ? err.message : String(err)}`);
        device = "wasm";
        extractor = await pipeline("feature-extraction", MODEL_ID, { revision: MODEL_REVISION, device, dtype: "q8", progress_callback });
      }
      passages = job.passages.slice(0, 200).map((p) => ({ ...p, text: p.text.slice(0, 1200) }));
      vectors = [];
      for (let i = 0; i < passages.length; i += 16) vectors.push(...(await embed(passages.slice(i, i + 16).map((p) => `${p.title}. ${p.text}`))));
      post({ type: "ready", device, passages: passages.length, ms: performance.now() - t });
    } else if (job.type === "query") {
      if (!extractor) throw new Error("Model not loaded.");
      const q = job.text.slice(0, MAX_QUERY).trim();
      if (!q) return;
      const t = performance.now();
      const [v] = await embed([q]);
      const results = passages.map((p, i) => ({ ...p, score: dot(v!, vectors[i]!) })).sort((a, b) => b.score - a.score).slice(0, 5);
      post({ type: "results", query: q, ms: performance.now() - t, results });
    }
  } catch (err) {
    post({ type: "error", message: err instanceof Error ? err.message : "Inference failed." });
  }
};
