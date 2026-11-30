import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checksum, convolveTS, instantiateBench, KERNELS, makeImage, prepareWasm, stats } from "@/lib/bench/convolve";
import { createConcurrencyLimit, createDailyBudget, createTokenBucket } from "@/server/rate-limit";

describe("convolution benchmark", () => {
  const wasmBytes = readFileSync("public/wasm/bench.wasm");

  it.each(Object.entries(KERNELS))("TypeScript and Rust/WASM outputs are byte-identical (%s)", async (_, k) => {
    const sizes: [number, number][] = [[1, 1], [3, 2], [64, 64], [257, 129]];
    const mod = await instantiateBench(wasmBytes);
    for (const [w, h] of sizes) {
      const img = makeImage(w, h, 7);
      const ts = new Uint8Array(w * h);
      convolveTS(img, ts, w, h, k);
      const r = prepareWasm(mod, img, w, h);
      r.run(k);
      const out = r.output();
      r.free();
      expect(checksum(out)).toBe(checksum(ts));
      expect(Buffer.compare(Buffer.from(out), Buffer.from(ts))).toBe(0);
    }
  });

  it("matches a recorded fixture (guards against both kernels changing together)", () => {
    const img = makeImage(64, 64, 42);
    const out = new Uint8Array(64 * 64);
    convolveTS(img, out, 64, 64, KERNELS.blur);
    expect(checksum(img)).toMatchInlineSnapshot(`"3401a3c3"`);
    expect(checksum(out)).toMatchInlineSnapshot(`"7d04cf23"`);
  });

  it("computes order statistics", () => {
    const s = stats([5, 1, 3, 2, 4]);
    expect(s).toMatchObject({ n: 5, median: 3, min: 1, max: 5, p25: 2, p75: 4, mean: 3 });
  });
});

describe("rate limits", () => {
  it("token bucket blocks after capacity and refills over time", () => {
    let t = 0;
    const b = createTokenBucket({ capacity: 2, refillPerMinute: 2, now: () => t });
    expect(b.take("a").ok).toBe(true);
    expect(b.take("a").ok).toBe(true);
    const r = b.take("a");
    expect(r.ok).toBe(false);
    expect(r.retryAfterSeconds).toBeGreaterThan(0);
    expect(b.take("b").ok).toBe(true);
    t += 30_000;
    expect(b.take("a").ok).toBe(true);
  });

  it("daily budget resets on a new day", () => {
    let t = 0;
    const d = createDailyBudget({ max: 1, now: () => t });
    expect(d.take()).toBe(true);
    expect(d.take()).toBe(false);
    t += 86_400_000;
    expect(d.take()).toBe(true);
  });

  it("concurrency limit releases once", () => {
    const c = createConcurrencyLimit(1);
    const r = c.acquire()!;
    expect(c.acquire()).toBeNull();
    r(); r();
    expect(c.active).toBe(0);
  });
});
