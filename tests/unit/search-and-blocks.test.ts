import { describe, expect, it } from "vitest";
import { createIndex, index, tokenize } from "@/lib/search";
import { parseBlock, safeHref, UI_BLOCK_TYPES } from "@/lib/ui-blocks";
import { getProjectDetail, getSkillEvidence, listProjects, searchExperience } from "@/lib/service";

describe("BM25 search", () => {
  it("tokenizes and drops stop words", () => {
    expect(tokenize("What is Milen's Node.js experience?")).toEqual(["node.js", "experience"]);
  });

  it("ranks the employment chunk first for employer questions", () => {
    expect(index.search("Accedia Sofia", 3)[0]?.chunk.id).toBe("exp-accedia");
  });

  it("finds project architecture", () => {
    const top = index.search("WebAssembly convolution worker", 3).map((r) => r.chunk.sourceId);
    expect(top).toContain("wasm-benchmark");
  });

  it("returns nothing for empty or nonsense queries", () => {
    expect(index.search("", 5)).toEqual([]);
    expect(index.search("zxqv wplk", 5)).toEqual([]);
  });

  it("applies filters and limits", () => {
    const i = createIndex([
      { id: "a", sourceId: "a", title: "x", heading: "y", url: "/", text: "alpha beta", category: "faq", hash: "", version: "1" },
      { id: "b", sourceId: "b", title: "x", heading: "y", url: "/", text: "alpha gamma", category: "profile", hash: "", version: "1" },
    ]);
    expect(i.search("alpha", 5, (c) => c.category === "faq").map((r) => r.chunk.id)).toEqual(["a"]);
    expect(i.search("alpha", 100).length).toBeLessThanOrEqual(10);
  });
});

describe("UI blocks", () => {
  it("covers all nine allowlisted component types", () => {
    expect(UI_BLOCK_TYPES.sort()).toEqual(["ArchitectureDiagram", "BenchmarkChart", "ContactCTA", "ExperienceTimeline", "ProjectCard", "ProjectComparison", "ResumeDownload", "SkillEvidence", "SourceList"]);
  });

  it("rejects unknown types and invalid props", () => {
    expect(parseBlock({ type: "RawHTML", html: "<script>" })).toBeNull();
    expect(parseBlock({ type: "ProjectCard", slug: "../etc/passwd" })).toBeNull();
    expect(parseBlock({ type: "ProjectComparison", slugs: ["a"] })).toBeNull();
    expect(parseBlock({ type: "ArchitectureDiagram", id: "unknown" })).toBeNull();
    expect(parseBlock({ type: "SourceList", sources: Array(7).fill({ title: "x", url: "/" }) })).toBeNull();
    expect(parseBlock({ type: "ProjectCard", slug: "wasm-benchmark" })).toEqual({ type: "ProjectCard", slug: "wasm-benchmark" });
  });

  it("allows only https and site-relative links", () => {
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,hi")).toBeNull();
    expect(safeHref("http://example.com")).toBeNull();
    expect(safeHref("//evil.example")).toBeNull();
    expect(safeHref("/projects/wasm-benchmark#results")).toBe("/projects/wasm-benchmark#results");
    expect(safeHref("https://github.com/milenpenkov")).toBe("https://github.com/milenpenkov");
  });
});

describe("service layer", () => {
  it("validates slugs", () => {
    expect(() => getProjectDetail("../../secret")).toThrow();
    expect(getProjectDetail("does-not-exist")).toBeNull();
    expect(getProjectDetail("portfolio-assistant")?.note).toMatch(/not employment/);
  });

  it("bounds list sizes", () => {
    expect(() => listProjects({ limit: 1000 })).toThrow();
    expect(listProjects({ domain: "AI" }).every((p) => p.domains.includes("AI"))).toBe(true);
  });

  it("separates professional and portfolio skill evidence", () => {
    expect(getSkillEvidence("Rust").matches[0]?.context).toBe("portfolio");
    expect(getSkillEvidence("Rust").matches[0]?.experience).toEqual([]);
    expect(getSkillEvidence("Python").matches[0]?.context).toBe("professional");
    expect(getSkillEvidence("Haskell").found).toBe(false);
  });

  it("searches experience only", () => {
    const r = searchExperience("Novatekra remote", 5);
    expect(r.results.map((x) => x.company)).toContain("Novatekra");
  });
});
