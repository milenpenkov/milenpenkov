import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    include: ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.ts", "tests/eval/**/*.test.ts"],
    environment: "node",
    env: { NEXT_PUBLIC_SITE_URL: "https://milenpenkov.vercel.app", AI_GATEWAY_API_KEY: "" },
  },
});
