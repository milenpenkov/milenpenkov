/**
 * TypeScript twin of crates/bench/src/lib.rs. Same algorithm, same integer
 * arithmetic (truncating division, clamp-to-edge borders, 0..255 clamping).
 */

export type Kernel = { name: string; weights: readonly number[]; divisor: number; bias: number };

export const KERNELS: Record<"blur" | "sharpen" | "edges", Kernel> = {
  blur: { name: "Gaussian blur", weights: [1, 2, 1, 2, 4, 2, 1, 2, 1], divisor: 16, bias: 0 },
  sharpen: { name: "Sharpen", weights: [0, -1, 0, -1, 5, -1, 0, -1, 0], divisor: 1, bias: 0 },
  edges: { name: "Edge detect", weights: [-1, -1, -1, -1, 8, -1, -1, -1, -1], divisor: 1, bias: 128 },
};

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

export function convolveTS(src: Uint8Array, dst: Uint8Array, w: number, h: number, k: Kernel) {
  const kw = k.weights;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let ky = -1; ky <= 1; ky++) {
        const yy = clamp(y + ky, 0, h - 1);
        for (let kx = -1; kx <= 1; kx++) {
          const xx = clamp(x + kx, 0, w - 1);
          acc = (acc + kw[(ky + 1) * 3 + (kx + 1)]! * src[yy * w + xx]!) | 0;
        }
      }
      const v = Math.trunc(acc / k.divisor) + k.bias;
      dst[y * w + x] = clamp(v, 0, 255);
    }
  }
}

/** Deterministic test image (mulberry32 PRNG mixed with a gradient so filters have structure). */
export function makeImage(w: number, h: number, seed = 42) {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const img = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) img[y * w + x] = Math.floor(((x + y) / (w + h)) * 160 + rand() * 95);
  return img;
}

export interface WasmBench {
  memory: WebAssembly.Memory;
  alloc(len: number): number;
  dealloc(p: number, len: number): void;
  convolve(src: number, dst: number, w: number, h: number, k0: number, k1: number, k2: number, k3: number, k4: number, k5: number, k6: number, k7: number, k8: number, divisor: number, bias: number): void;
}

export async function instantiateBench(bytes: BufferSource) {
  const { instance } = await WebAssembly.instantiate(bytes, {});
  return instance.exports as unknown as WasmBench;
}

/** Copies the image into WASM memory once; returns a runner for steady-state timing. */
export function prepareWasm(m: WasmBench, src: Uint8Array, w: number, h: number) {
  const n = w * h;
  const s = m.alloc(n);
  const d = m.alloc(n);
  new Uint8Array(m.memory.buffer, s, n).set(src);
  return {
    run(k: Kernel) {
      const [k0, k1, k2, k3, k4, k5, k6, k7, k8] = k.weights as [number, number, number, number, number, number, number, number, number];
      m.convolve(s, d, w, h, k0, k1, k2, k3, k4, k5, k6, k7, k8, k.divisor, k.bias);
    },
    output() { return new Uint8Array(m.memory.buffer, d, n).slice(); },
    free() { m.dealloc(s, n); m.dealloc(d, n); },
  };
}

export function stats(samples: number[]) {
  const s = [...samples].sort((a, b) => a - b);
  const q = (p: number) => {
    const i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
    return s[lo]! + (s[hi]! - s[lo]!) * (i - lo);
  };
  return { n: s.length, median: q(0.5), p25: q(0.25), p75: q(0.75), min: s[0]!, max: s.at(-1)!, mean: s.reduce((a, b) => a + b, 0) / s.length };
}

export function checksum(b: Uint8Array) {
  let h = 0x811c9dc5;
  for (let i = 0; i < b.length; i++) { h ^= b[i]!; h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, "0");
}
