// Deterministic résumé PDF export.
//
//   npm run build && npm run resume:export            # US Letter (default)
//   npm run resume:export -- --a4                     # also write an A4 variant
//   npm run resume:export -- --url http://localhost:3000   # use an already running server
//
// Renders /resume with print media in headless Chromium, writes
// public/Milen-Penkov-Resume-<version>.pdf, then verifies the PDF: selectable
// text, key content present, reading order, page count.

import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { extractText, getDocumentProxy } from "unpdf";

const args = process.argv.slice(2);
const a4 = args.includes("--a4");
const urlArg = args.includes("--url") ? args[args.indexOf("--url") + 1] : null;
const PORT = 4173;
const base = urlArg ?? `http://localhost:${PORT}`;

async function waitFor(url, ms = 30_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { const r = await fetch(url); if (r.ok) return r; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server did not start at ${url}`);
}

let server = null;
if (!urlArg) {
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { stdio: "ignore", env: { ...process.env, SITE_INDEXABLE: "false" } });
}

try {
  const health = await (await waitFor(`${base}/api/health`)).json();
  const name = `Milen-Penkov-Resume-${health.resumeVersion}`;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.emulateMedia({ media: "print", colorScheme: "light" });
  await page.goto(`${base}/resume`, { waitUntil: "networkidle" });

  const formats = [{ format: "Letter", file: `public/${name}.pdf` }];
  if (a4) formats.push({ format: "A4", file: `public/${name}-A4.pdf` });

  for (const f of formats) {
    const pdf = await page.pdf({ format: f.format, printBackground: false, preferCSSPageSize: f.format === "Letter", margin: { top: "0.45in", bottom: "0.45in", left: "0.55in", right: "0.55in" }, tagged: true, outline: false });
    writeFileSync(f.file, pdf);

    // Verification
    const doc = await getDocumentProxy(new Uint8Array(pdf));
    const { text, totalPages } = await extractText(doc, { mergePages: true });
    const flat = text.replace(/\s+/g, " ");
    const lower = flat.toLowerCase();
    const required = ["Milen Penkov", "Summary", "Experience", "Senior Software Engineer, Novatekra", "Software Engineer, Accedia", "Skills", "Education", "Certifications", "Selected Projects", "Languages", "linkedin.com/in/milen-p-221656452"];
    const missing = required.filter((r) => !lower.includes(r.toLowerCase()));
    // Headings are rendered in capitals (CSS text-transform), so match them exactly to avoid
    // hitting the same words inside body text (e.g. "experience" in the summary).
    const order = ["Summary", "Skills", "Experience", "Selected Projects", "Education, Certifications & Languages"].map((h) => flat.indexOf(h.toUpperCase()));
    const ordered = order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1]));
    const forbidden = ["Download PDF", "Print", "Skip to content", "Assistant"].filter((s) => flat.includes(s));
    console.log(`${f.file}: ${pdf.length} bytes, ${totalPages} page(s), ${flat.length} chars of text`);
    if (missing.length) throw new Error(`PDF is missing: ${missing.join(", ")}`);
    if (!ordered) throw new Error("PDF reading order does not match the résumé section order");
    if (forbidden.length) throw new Error(`PDF contains page chrome: ${forbidden.join(", ")}`);
    if (totalPages > 2) throw new Error(`PDF has ${totalPages} pages; expected 1–2`);
  }
  await browser.close();
  console.log("Résumé export verified.");
} finally {
  server?.kill();
}
