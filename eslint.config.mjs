import next from "eslint-config-next";

const config = [
  { ignores: ["legacy/**", "crates/**", ".next/**", "public/**", "test-results/**", "playwright-report/**", "next-env.d.ts"] },
  ...next,
];

export default config;
