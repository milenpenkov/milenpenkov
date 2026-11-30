"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { ProjectCard } from "@/components/project-card";
import { content, getDiagram, getProject, resumePdfName } from "@/lib/content";
import type { Project } from "@/lib/schemas";
import { parseBlock, safeHref, type UIBlock } from "@/lib/ui-blocks";
import { BENCH_STORAGE_KEY, BenchmarkBars, type StoredBenchmark } from "@/features/lab/wasm/benchmark-bars";

/**
 * Fixed registry of generative-UI components. Props are re-validated here even
 * though the server already validated them; anything unknown renders as nothing.
 * Displayed facts come from validated content, never from model text.
 */
export function RenderBlock({ block }: { block: unknown }) {
  const b = parseBlock(block);
  if (!b) return null;
  return <div className="mt-3">{render(b)}</div>;
}

function render(b: UIBlock) {
  switch (b.type) {
    case "ProjectCard": {
      const p = getProject(b.slug);
      return p ? <ProjectCard project={p} headingLevel="h4" /> : null;
    }
    case "ProjectComparison": {
      const ps = b.slugs.map(getProject).filter((p) => p !== undefined);
      if (ps.length < 2) return null;
      return (
        <div className="overflow-x-auto rounded-xl border border-line" tabIndex={0} role="region" aria-label="Project comparison (scrollable)">
          <table className="w-full min-w-[480px] text-left text-sm">
            <caption className="sr-only">Comparison of {ps.map((p) => p.title).join(", ")}</caption>
            <thead className="bg-sunk"><tr><th scope="col" className="p-3 font-medium">Aspect</th>{ps.map((p) => <th key={p.slug} scope="col" className="p-3 font-medium"><Link className="underline" href={`/projects/${p.slug}`}>{p.title}</Link></th>)}</tr></thead>
            <tbody>
              {([
                ["Domains", (p: Project) => p.domains.join(", ")],
                ["Status", (p: Project) => p.status],
                ["Key technologies", (p: Project) => p.technologies.slice(0, 4).join(", ")],
                ["Main limitation", (p: Project) => p.limitations[0] ?? "None documented"],
              ] as const).map(([k, f]) => (
                <tr key={k} className="border-t border-line"><th scope="row" className="p-3 align-top font-medium text-muted">{k}</th>{ps.map((p) => <td key={p.slug} className="p-3 align-top">{f(p)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "SkillEvidence": {
      const q = b.skill.toLowerCase();
      const s = content.skills.find((x) => x.name.toLowerCase() === q) ?? content.skills.find((x) => x.name.toLowerCase().includes(q));
      if (!s) return null;
      const exps = s.experienceIds.flatMap((id) => content.experience.filter((e) => e.id === id));
      const projs = s.projectSlugs.map(getProject).filter((p) => p !== undefined);
      return (
        <div className="rounded-xl border border-line bg-elev p-4 text-sm">
          <p className="font-semibold">{s.name} <span className={s.context === "professional" ? "ml-1 text-xs font-medium text-ok" : "ml-1 text-xs font-medium text-warn"}>{s.context === "professional" ? "Professional" : "Portfolio demonstration"}</span></p>
          {exps.length > 0 && <p className="mt-2 text-muted">Employment: {exps.map((e, i) => <span key={e.id}>{i > 0 && ", "}<Link className="underline" href={`/experience#${e.id}`}>{e.role}, {e.company}</Link></span>)}</p>}
          {s.context === "professional" && exps.length === 0 && <p className="mt-2 text-muted">Listed on the résumé; not tied to a specific employer.</p>}
          {projs.length > 0 && <p className="mt-1 text-muted">Projects: {projs.map((p, i) => <span key={p.slug}>{i > 0 && ", "}<Link className="underline" href={`/projects/${p.slug}`}>{p.title}</Link></span>)}</p>}
        </div>
      );
    }
    case "ExperienceTimeline":
      return <div className="rounded-xl border border-line bg-elev p-5"><ExperienceTimeline ids={b.ids} detailed={false} headingLevel="h4" /></div>;
    case "ArchitectureDiagram": {
      const d = getDiagram(b.id);
      return d ? <ArchitectureDiagram diagram={d} compact /> : null;
    }
    case "ResumeDownload":
      return (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-elev p-4 text-sm">
          <span className="mr-auto font-medium">Résumé</span>
          <a className="inline-flex min-h-10 items-center rounded-lg bg-accent px-3 font-medium text-accent-fg" href={`/${resumePdfName}`} download>Download PDF</a>
          <Link className="inline-flex min-h-10 items-center rounded-lg border border-line-strong px-3" href="/resume">View online</Link>
        </div>
      );
    case "SourceList": {
      const items = b.sources.map((s) => ({ ...s, href: safeHref(s.url) })).filter((s) => s.href);
      if (!items.length) return null;
      return (
        <div className="text-xs text-muted">
          <p className="font-medium text-fg">Sources</p>
          <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">{items.map((s) => <li key={s.href}><Link className="underline" href={s.href!}>{s.title}</Link></li>)}</ul>
        </div>
      );
    }
    case "ContactCTA": {
      const c = content.profile.contacts.find((x) => x.preferred)!;
      return (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-elev p-4 text-sm">
          <span className="mr-auto">Reach Milen directly on {c.label}.</span>
          <a className="inline-flex min-h-10 items-center rounded-lg bg-accent px-3 font-medium text-accent-fg" href={c.url} target="_blank" rel="noopener noreferrer">Open {c.label}<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
      );
    }
    case "BenchmarkChart":
      return <StoredBenchmarkChart />;
  }
}

const subscribe = (cb: () => void) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); };
const read = () => localStorage.getItem(BENCH_STORAGE_KEY);

/** Shows only results the visitor measured on their own device; never stored or invented numbers. */
function StoredBenchmarkChart() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  let data: StoredBenchmark | null = null;
  try { data = raw ? (JSON.parse(raw) as StoredBenchmark) : null; } catch { data = null; }
  if (!data) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong p-4 text-sm text-muted">
        No benchmark has been run in this browser yet. Results depend on your device, so none are shown by default. <Link className="text-accent-text underline" href="/lab/wasm">Run the benchmark</Link>.
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-line bg-elev p-4">
      <BenchmarkBars result={data} />
      <p className="mt-2 text-xs text-subtle">Measured in this browser on {new Date(data.at).toLocaleString()}. <Link className="underline" href="/lab/wasm">Run again</Link></p>
    </div>
  );
}
