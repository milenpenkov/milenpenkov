import Link from "next/link";
import type { Project } from "@/lib/schemas";
import { KIND_LABEL, STATUS_LABEL, Tag } from "./ui";

export function ProjectCard({ project, headingLevel = "h3" }: { project: Project; headingLevel?: "h2" | "h3" | "h4" }) {
  const H = headingLevel;
  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-line bg-elev p-5 transition-colors hover:border-line-strong">
      <div className="flex flex-wrap gap-2">
        <Tag tone="accent">{KIND_LABEL[project.kind]}</Tag>
        <Tag tone={project.status === "live" ? "ok" : "neutral"}>{STATUS_LABEL[project.status]}</Tag>
      </div>
      <H className="mt-4 font-serif text-lg font-semibold leading-snug">
        <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none group-has-[:focus-visible]:underline">
          {project.title}
        </Link>
      </H>
      <p className="mt-2 flex-1 text-sm text-muted">{project.summary}</p>
      <p className="mt-4 font-mono text-xs text-subtle">{project.technologies.slice(0, 5).join(" · ")}</p>
    </article>
  );
}
