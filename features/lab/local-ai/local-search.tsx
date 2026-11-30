"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LocalAIJob, LocalAIMessage } from "@/workers/local-ai.worker";

type Passage = { id: string; title: string; url: string; text: string };
type State =
  | { kind: "idle" }
  | { kind: "unsupported"; reason: string }
  | { kind: "loading"; files: Record<string, { loaded: number; total: number }> }
  | { kind: "ready"; device: string; passages: number; ms: number }
  | { kind: "error"; message: string };

const MAX_QUERY = 256;
const mb = (n: number) => (n / 1_048_576).toFixed(1);

export function LocalSearch({ passages }: { passages: Passage[] }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Extract<LocalAIMessage, { type: "results" }> | null>(null);
  const worker = useRef<Worker | null>(null);

  useEffect(() => {
    if (typeof WebAssembly !== "object" || typeof Worker === "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time capability probe
      setState({ kind: "unsupported", reason: "This browser lacks WebAssembly or Web Workers, which the demo needs. Nothing will be sent to a server instead." });
    }
    return () => worker.current?.terminate();
  }, []);

  const load = () => {
    worker.current?.terminate();
    setState({ kind: "loading", files: {} });
    const w = new Worker(new URL("../../../workers/local-ai.worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    w.onmessage = (e: MessageEvent<LocalAIMessage>) => {
      const m = e.data;
      if (m.type === "progress") setState((s) => (s.kind === "loading" ? { kind: "loading", files: { ...s.files, [m.file]: { loaded: m.loaded, total: m.total } } } : s));
      else if (m.type === "ready") setState({ kind: "ready", device: m.device, passages: m.passages, ms: m.ms });
      else if (m.type === "results") { setResults(m); setBusy(false); }
      else { setState({ kind: "error", message: m.message }); setBusy(false); }
    };
    w.onerror = () => setState({ kind: "error", message: "The inference worker failed to start." });
    w.postMessage({ type: "load", passages } satisfies LocalAIJob);
  };
  const cancel = () => { worker.current?.terminate(); worker.current = null; setState({ kind: "idle" }); };
  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const t = query.trim().slice(0, MAX_QUERY);
    if (!t || !worker.current || state.kind !== "ready") return;
    setBusy(true);
    worker.current.postMessage({ type: "query", text: t } satisfies LocalAIJob);
  };

  if (state.kind === "unsupported") return <p role="alert" className="rounded-xl border border-warn/50 p-5 text-sm">{state.reason}</p>;

  return (
    <div className="rounded-2xl border border-line bg-elev p-5 sm:p-6">
      {state.kind === "idle" && (
        <div>
          <h2 className="font-semibold">Download the model to start</h2>
          <p className="mt-2 text-sm text-muted">
            This downloads about <strong>50 MB</strong>: 23 MB of model weights from Hugging Face and the 27 MB ONNX runtime from this site. Your browser usually caches both. Nothing is downloaded until you click. After that, your searches run on this device and are never sent anywhere.
          </p>
          <button type="button" onClick={load} className="mt-4 min-h-11 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg">Download model and start</button>
        </div>
      )}
      {state.kind === "loading" && (
        <div role="status" aria-live="polite">
          <p className="font-medium">Downloading and preparing the model…</p>
          <ul className="mt-3 space-y-1 font-mono text-xs text-muted">
            {Object.entries(state.files).map(([f, p]) => (
              <li key={f}>{f}: {p.total ? `${mb(p.loaded)} / ${mb(p.total)} MB` : `${mb(p.loaded)} MB`}</li>
            ))}
          </ul>
          <button type="button" onClick={cancel} className="mt-4 min-h-11 rounded-lg border border-line-strong px-4 text-sm font-medium">Cancel</button>
        </div>
      )}
      {state.kind === "error" && (
        <div role="alert">
          <p className="text-sm text-warn">{state.message}</p>
          <button type="button" onClick={load} className="mt-3 min-h-11 rounded-lg border border-line-strong px-4 text-sm font-medium">Retry</button>
        </div>
      )}
      {state.kind === "ready" && (
        <div>
          <p className="text-sm text-muted" role="status">Model ready on <strong>{state.device === "webgpu" ? "WebGPU" : "WebAssembly (CPU)"}</strong>. Indexed {state.passages} passages locally in {(state.ms / 1000).toFixed(1)} s.</p>
          <form onSubmit={search} className="mt-4 flex gap-2">
            <label htmlFor="local-q" className="sr-only">Search query</label>
            <input id="local-q" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={MAX_QUERY} placeholder="e.g. cloud deployment experience" className="min-h-11 flex-1 rounded-lg border border-line-strong bg-bg px-3" />
            <button type="submit" disabled={busy || !query.trim()} className="min-h-11 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg disabled:opacity-50">Search</button>
          </form>
          {results && (
            <div className="mt-5" aria-live="polite">
              <p className="text-xs text-subtle">Top matches for “{results.query}” · computed on-device in {results.ms.toFixed(0)} ms. Scores are cosine similarity (higher is closer).</p>
              <ol className="mt-3 space-y-3">
                {results.results.map((r) => (
                  <li key={r.id} className="rounded-lg border border-line p-3 text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <Link href={r.url} className="font-medium underline">{r.title}</Link>
                      <span className="font-mono text-xs text-subtle">{r.score.toFixed(3)}</span>
                    </div>
                    <p className="mt-1 line-clamp-3 text-muted">{r.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
