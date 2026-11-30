import Link from "next/link";
import { Fragment } from "react";
import { safeHref } from "@/lib/ui-blocks";

/**
 * Minimal, safe markdown subset for assistant text: paragraphs, bullet lines,
 * **bold** and [links](url). Everything is rendered as React text nodes;
 * no HTML from the model is ever injected.
 */
export function SafeText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim());
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) {
          return <ul key={i} className="my-2 list-disc space-y-1 pl-5">{lines.map((l, j) => <li key={j}><Inline text={l.replace(/^\s*[-*•]\s+/, "")} /></li>)}</ul>;
        }
        return <p key={i} className="my-2 first:mt-0 last:mb-0">{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}<Inline text={l} /></Fragment>)}</p>;
      })}
    </>
  );
}

function Inline({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  const re = /\[([^\]]{1,120})\]\(([^)\s]{1,300})\)|\*\*([^*]{1,200})\*\*/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] && m[2]) {
      const href = safeHref(m[2]);
      if (href) {
        const external = /^https?:/.test(href);
        out.push(<Link key={k++} href={href} className="text-accent-text underline" {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}>{m[1]}</Link>);
      } else out.push(m[1]);
    } else if (m[3]) out.push(<strong key={k++}>{m[3]}</strong>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
