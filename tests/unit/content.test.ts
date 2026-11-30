import { describe, expect, it } from "vitest";
import { assertIntegrity, content, formatRange, publicProjects } from "@/lib/content";
import { corpus, hash } from "@/lib/corpus";

describe("content", () => {
  it("parses and passes integrity checks", () => {
    expect(content.profile.name).toBe("Milen Penkov");
    expect(content.experience.length).toBeGreaterThan(0);
    expect(() => assertIntegrity(content)).not.toThrow();
  });

  it("lists experience in reverse-chronological order", () => {
    const starts = content.experience.map((e) => e.start);
    expect([...starts].sort().reverse()).toEqual(starts);
  });

  it("never ties portfolio-only skills to employment", () => {
    for (const s of content.skills.filter((s) => s.context === "portfolio")) expect(s.experienceIds).toEqual([]);
  });

  it("marks every current project as a portfolio project, not professional work", () => {
    for (const p of publicProjects) expect(p.kind).toBe("portfolio");
  });

  it("rejects dangling evidence references", () => {
    const broken = structuredClone(content);
    broken.experience[0]!.evidence = ["ev-does-not-exist"];
    expect(() => assertIntegrity(broken)).toThrow(/unknown evidence/);
  });

  it("rejects placeholder text", () => {
    const broken = structuredClone(content);
    broken.profile.summary = "TODO write summary";
    expect(() => assertIntegrity(broken)).toThrow(/placeholder/);
  });

  it("rejects portfolio skills that claim employment", () => {
    const broken = structuredClone(content);
    const s = broken.skills.find((x) => x.context === "portfolio")!;
    s.experienceIds = ["novatekra"];
    expect(() => assertIntegrity(broken)).toThrow(/must not claim employment/);
  });

  it("formats date ranges", () => {
    expect(formatRange("2022-07", null)).toBe("Jul 2022 – Present");
    expect(formatRange("2020-10", "2022-07")).toBe("Oct 2020 – Jul 2022");
  });
});

describe("corpus", () => {
  it("only contains public content with unique ids, URLs and hashes", () => {
    const ids = new Set(corpus.map((c) => c.id));
    expect(ids.size).toBe(corpus.length);
    for (const c of corpus) {
      expect(c.url).toMatch(/^\/|^https:\/\//);
      expect(c.hash).toBe(hash(c.title + c.heading + c.text));
    }
  });

  it("labels employment and portfolio chunks distinctly", () => {
    expect(corpus.filter((c) => c.category === "employment").length).toBe(content.experience.length);
    expect(corpus.filter((c) => c.id.startsWith("proj-")).every((c) => c.category === "portfolio")).toBe(true);
  });

  it("hash is stable", () => {
    expect(hash("abc")).toBe(hash("abc"));
    expect(hash("abc")).not.toBe(hash("abd"));
  });
});
