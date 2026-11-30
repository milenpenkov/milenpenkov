import type { Metadata } from "next";
import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { Container, cx, PageHeader, STATUS_LABEL } from "@/components/ui";
import { publicProjects } from "@/lib/content";

export const metadata: Metadata = { title: "Projects", description: "Case studies with architecture, decisions, tests and limitations.", alternates: { canonical: "/projects" } };

const DOMAINS = [...new Set(publicProjects.flatMap((p) => p.domains))];
const STATUSES = [...new Set(publicProjects.map((p) => p.status))];
const TECH = [...new Set(publicProjects.flatMap((p) => p.technologies))].sort();

type SP = Promise<{ domain?: string; status?: string; tech?: string }>;

type Key = "domain" | "status" | "tech";
type Params = { domain?: string; status?: string; tech?: string };

function href(sp: Params, k: Key, v?: string) {
  const q = new URLSearchParams(Object.entries({ ...sp, [k]: v }).filter((e): e is [string, string] => typeof e[1] === "string" && e[1] !== ""));
  const s = q.toString();
  return s ? `/projects?${s}` : "/projects";
}

function Filter({ sp, k, label, values, fmt }: { sp: Params; k: Key; label: string; values: string[]; fmt?: (v: string) => string }) {
  return (
    <div>
      <h2 className="font-mono text-xs uppercase tracking-wider text-subtle">{label}</h2>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {[undefined, ...values].map((v) => {
          const active = (sp[k] ?? undefined) === v;
          return (
            <li key={v ?? "all"}>
              <Link href={href(sp, k, v)} aria-current={active ? "true" : undefined} scroll={false}
                className={cx("inline-flex min-h-9 items-center rounded-md border px-2.5 text-sm", active ? "border-fg bg-fg text-bg" : "border-line bg-elev hover:border-line-strong")}>
                {v ? (fmt ? fmt(v) : v) : "All"}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Filtering uses plain links and query params, so it works without JavaScript. */
export default async function Projects({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const list = publicProjects.filter((p) =>
    (!sp.domain || p.domains.includes(sp.domain as never)) && (!sp.status || p.status === sp.status) && (!sp.tech || p.technologies.includes(sp.tech)));

  return (
    <>
      <PageHeader eyebrow="Projects" title="Case studies" lede="Each case study covers the problem, constraints, architecture, decisions, tests, results and known limitations. All current projects were built for this portfolio and are open source." />
      <Container className="py-12">
        <div className="mb-10 grid gap-6 md:grid-cols-3">
          <Filter sp={sp} k="domain" label="Domain" values={DOMAINS} />
          <Filter sp={sp} k="status" label="Status" values={STATUSES} fmt={(v) => STATUS_LABEL[v as keyof typeof STATUS_LABEL]} />
          <Filter sp={sp} k="tech" label="Technology" values={TECH.slice(0, 12)} />
        </div>
        <p className="mb-5 text-sm text-muted" role="status">{list.length} {list.length === 1 ? "project" : "projects"}</p>
        {list.length ? (
          <div className="grid gap-5 md:grid-cols-2">{list.map((p) => <ProjectCard key={p.slug} project={p} headingLevel="h2" />)}</div>
        ) : (
          <p className="rounded-xl border border-dashed border-line-strong p-8 text-center text-muted">No projects match these filters. <Link className="text-accent-text underline" href="/projects">Clear filters</Link></p>
        )}
      </Container>
    </>
  );
}
