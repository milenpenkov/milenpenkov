import type { BenchResult } from "@/workers/bench.worker";

export const BENCH_STORAGE_KEY = "lab.wasm.lastResult.v1";
export type StoredBenchmark = BenchResult & { at: string; userAgent: string; cores: number | null };

const fmt = (n: number) => (n < 10 ? n.toFixed(2) : n.toFixed(1));

/** Bars of measured medians with IQR, plus an equivalent data table. */
export function BenchmarkBars({ result }: { result: BenchResult }) {
  const rows = [
    { label: "TypeScript", s: result.ts },
    { label: "Rust → WASM", s: result.wasm },
  ];
  const max = Math.max(...rows.map((r) => r.s.p75), 0.001);
  return (
    <div>
      <p className="text-sm font-medium">{result.kernel}, {result.size}×{result.size} px · median per run (lower is faster)</p>
      <div className="mt-3 space-y-3" aria-hidden="true">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[7.5rem_1fr_4.5rem] items-center gap-3 text-sm">
            <span className="text-muted">{r.label}</span>
            <div className="relative h-5 rounded bg-sunk">
              <div className="absolute inset-y-0 left-0 rounded bg-accent" style={{ width: `${(r.s.median / max) * 100}%` }} />
              <div className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-fg/60" style={{ left: `${(r.s.p25 / max) * 100}%`, width: `${Math.max(((r.s.p75 - r.s.p25) / max) * 100, 0.5)}%` }} />
            </div>
            <span className="text-right font-mono tabular-nums">{fmt(r.s.median)} ms</span>
          </div>
        ))}
      </div>
      <table className="mt-4 w-full text-left text-xs">
        <caption className="sr-only">Benchmark timings in milliseconds</caption>
        <thead><tr className="text-subtle"><th scope="col" className="py-1 font-medium">Implementation</th><th scope="col" className="font-medium">Median</th><th scope="col" className="font-medium">IQR</th><th scope="col" className="font-medium">Min</th><th scope="col" className="font-medium">Max</th><th scope="col" className="font-medium">n</th></tr></thead>
        <tbody className="font-mono tabular-nums">
          {rows.map((r) => (
            <tr key={r.label} className="border-t border-line"><th scope="row" className="py-1 font-sans font-normal">{r.label}</th><td>{fmt(r.s.median)}</td><td>{fmt(r.s.p25)}–{fmt(r.s.p75)}</td><td>{fmt(r.s.min)}</td><td>{fmt(r.s.max)}</td><td>{r.s.n}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted">
        One-time WASM costs: instantiate {fmt(result.instantiateMs)} ms, copy input {fmt(result.copyMs)} ms (not included above).
        Outputs {result.equal ? <span className="text-ok">identical</span> : <span className="text-warn">DIFFER</span>} (checksum {result.checksumWasm}).
      </p>
    </div>
  );
}
