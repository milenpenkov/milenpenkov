"use client";

import { useEffect, useRef, useState } from "react";
import type { BenchJob, BenchMessage, BenchResult } from "@/workers/bench.worker";
import { BENCH_STORAGE_KEY, BenchmarkBars } from "./benchmark-bars";

const SIZES = [256, 512, 1024, 2048];

export function Benchmark() {
  const [size, setSize] = useState(1024);
  const [kernel, setKernel] = useState<BenchJob["kernel"]>("blur");
  const [samples, setSamples] = useState(15);
  const [progress, setProgress] = useState<{ phase: string; done: number; total: number } | null>(null);
  const [result, setResult] = useState<BenchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const worker = useRef<Worker | null>(null);

  useEffect(() => () => worker.current?.terminate(), []);

  const run = () => {
    worker.current?.terminate();
    setError(null); setResult(null); setProgress({ phase: "Starting", done: 0, total: 1 });
    const w = new Worker(new URL("../../../workers/bench.worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    w.onmessage = (e: MessageEvent<BenchMessage>) => {
      const m = e.data;
      if (m.type === "progress") setProgress(m);
      else if (m.type === "result") {
        setResult(m.result); setProgress(null); w.terminate(); worker.current = null;
        try {
          localStorage.setItem(BENCH_STORAGE_KEY, JSON.stringify({ ...m.result, at: new Date().toISOString(), userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency ?? null }));
        } catch { /* storage full or disabled: fine */ }
      } else { setError(m.message); setProgress(null); w.terminate(); worker.current = null; }
    };
    w.onerror = () => { setError("The worker failed to start. Your browser may not support module workers or WebAssembly."); setProgress(null); };
    w.postMessage({ type: "run", size, samples, warmup: 3, kernel } satisfies BenchJob);
  };
  const cancel = () => { worker.current?.terminate(); worker.current = null; setProgress(null); };

  const running = progress !== null;
  return (
    <div className="rounded-2xl border border-line bg-elev p-5 sm:p-6">
      <fieldset disabled={running} className="grid gap-4 sm:grid-cols-3">
        <legend className="sr-only">Benchmark settings</legend>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Image size</span>
          <select value={size} onChange={(e) => setSize(Number(e.target.value))} className="min-h-11 w-full rounded-lg border border-line-strong bg-bg px-3">
            {SIZES.map((s) => <option key={s} value={s}>{s} × {s}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Kernel</span>
          <select value={kernel} onChange={(e) => setKernel(e.target.value as BenchJob["kernel"])} className="min-h-11 w-full rounded-lg border border-line-strong bg-bg px-3">
            <option value="blur">Gaussian blur</option><option value="sharpen">Sharpen</option><option value="edges">Edge detect</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Samples per implementation</span>
          <select value={samples} onChange={(e) => setSamples(Number(e.target.value))} className="min-h-11 w-full rounded-lg border border-line-strong bg-bg px-3">
            {[5, 15, 30].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      </fieldset>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {running ? (
          <button type="button" onClick={cancel} className="min-h-11 rounded-lg border border-line-strong px-4 text-sm font-medium">Cancel</button>
        ) : (
          <button type="button" onClick={run} className="min-h-11 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg">Run benchmark</button>
        )}
        <div role="status" aria-live="polite" className="text-sm text-muted">
          {progress && (<>
            <span>{progress.phase} ({progress.done}/{progress.total})</span>
            <progress className="ml-3 h-2 w-40 align-middle accent-[var(--accent)]" max={progress.total} value={progress.done} />
          </>)}
          {!progress && result && "Done."}
        </div>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-warn">{error}</p>}
      {result && <div className="mt-6 border-t border-line pt-5"><BenchmarkBars result={result} /></div>}
    </div>
  );
}
