// Build-time asset copy:
// 1. The Rust benchmark module -> public/wasm/bench.wasm. If no local Rust build exists,
//    the committed public/wasm/bench.wasm is used as-is.
// 2. ONNX Runtime Web files for the on-device AI demo -> public/ort/ (gitignored),
//    so they are served same-origin instead of from a CDN.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";

const src = "crates/bench/target/wasm32-unknown-unknown/release/bench.wasm";
const dst = "public/wasm/bench.wasm";
mkdirSync("public/wasm", { recursive: true });
if (existsSync(src)) {
  copyFileSync(src, dst);
  console.log(`wasm: copied ${src} -> ${dst} (${statSync(dst).size} bytes)`);
} else if (existsSync(dst)) {
  console.log(`wasm: no local Rust build; using committed ${dst}`);
} else {
  console.error("wasm: no build found. Run `npm run wasm:build` (requires Rust + wasm32-unknown-unknown target).");
  process.exit(1);
}

mkdirSync("public/ort", { recursive: true });
for (const f of ["ort-wasm-simd-threaded.asyncify.mjs", "ort-wasm-simd-threaded.asyncify.wasm"]) {
  copyFileSync(`node_modules/onnxruntime-web/dist/${f}`, `public/ort/${f}`);
}
console.log("ort: copied ONNX Runtime Web (asyncify build) -> public/ort/");
