import { content, formatRange } from "@/lib/content";
import { Tag } from "./ui";

export function ExperienceTimeline({ ids, detailed = true, headingLevel = "h3" }: { ids?: string[]; detailed?: boolean; headingLevel?: "h2" | "h3" | "h4" }) {
  const items = content.experience.filter((e) => !ids?.length || ids.includes(e.id));
  const H = headingLevel;
  return (
    <ol className="relative space-y-10 border-l border-line pl-6">
      {items.map((e) => (
        <li key={e.id} id={e.id} className="relative scroll-mt-24">
          <span aria-hidden="true" className={`absolute -left-[31px] top-1.5 size-3 rounded-full border-2 border-bg ${e.end ? "bg-line-strong" : "bg-accent"}`} />
          <p className="font-mono text-xs text-subtle">
            <time dateTime={e.start}>{formatRange(e.start, e.end)}</time> · {e.workMode} · {e.location}
          </p>
          <H className="mt-1 text-lg font-semibold">
            {e.role} <span className="font-normal text-muted">· {e.company}</span>
          </H>
          {detailed ? (
            <>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] marker:text-subtle">
                {e.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
              <div className="mt-3 flex flex-wrap gap-1.5">{e.technologies.map((t) => <Tag key={t}>{t}</Tag>)}</div>
            </>
          ) : (
            <p className="mt-1 text-sm text-muted">{e.summary}</p>
          )}
        </li>
      ))}
    </ol>
  );
}
