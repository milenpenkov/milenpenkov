import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// CSP: no inline scripts except Next's own runtime (needs 'unsafe-inline' without nonces on static pages),
// 'wasm-unsafe-eval' for the WASM benchmark and ONNX runtime, and Hugging Face hosts for the
// opt-in local-AI model download. Nothing else is allowed to be fetched.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' https://huggingface.co https://*.huggingface.co https://*.hf.co",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  typedRoutes: false,
  async headers() {
    const noindex = process.env.SITE_INDEXABLE === "false"
      ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
      : [];
    return [{ source: "/:path*", headers: [...securityHeaders, ...noindex] }];
  },
};

export default config;
