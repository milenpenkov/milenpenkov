import Link from "next/link";
import { content } from "@/lib/content";

export function SkillGroups() {
  const pro = content.skills.filter((s) => s.context === "professional");
  const port = content.skills.filter((s) => s.context === "portfolio");
  const groups = [...new Set(pro.map((s) => s.group))];
  return (
    <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
      <div>
        <h3 className="text-sm font-semibold">Used professionally</h3>
        <p className="mt-1 text-sm text-muted">From the résumé and employment history.</p>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2">
          {groups.map((g) => (
            <div key={g}>
              <dt className="font-mono text-xs uppercase tracking-wider text-subtle">{g}</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {pro.filter((s) => s.group === g).map((s) => (
                  <span key={s.name} className="rounded-md border border-line bg-elev px-2.5 py-1 text-sm">{s.name}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-xl border border-dashed border-line-strong p-5">
        <h3 className="text-sm font-semibold">Demonstrated in portfolio projects</h3>
        <p className="mt-1 text-sm text-muted">Built for this site. These show capability, not prior employment use.</p>
        <ul className="mt-4 space-y-2 text-sm">
          {port.map((s) => (
            <li key={s.name} className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span>{s.name}</span>
              {s.projectSlugs[0] && <Link className="text-xs text-accent-text underline" href={`/projects/${s.projectSlugs[0]}`}>evidence<span className="sr-only"> for {s.name}</span></Link>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
