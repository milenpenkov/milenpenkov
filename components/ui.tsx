import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Container({ className, ...p }: ComponentProps<"div">) {
  return <div className={cx("mx-auto w-full max-w-6xl px-5 sm:px-8", className)} {...p} />;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx("font-mono text-xs font-medium uppercase tracking-[0.14em] text-accent-text", className)}>{children}</p>;
}

export function PageHeader({ eyebrow, title, lede, children }: { eyebrow: string; title: string; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className="border-b border-line pb-10 pt-14 sm:pt-20">
      <Container>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">{title}</h1>
        {lede && <div className="mt-5 max-w-2xl text-lg text-muted">{lede}</div>}
        {children}
      </Container>
    </header>
  );
}

export function SectionHeading({ id, eyebrow, title, action }: { id?: string; eyebrow?: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 id={id} className="mt-2 font-serif text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

const btn = {
  primary: "bg-accent text-accent-fg hover:opacity-90",
  secondary: "border border-line-strong bg-elev text-fg hover:border-fg/40",
  ghost: "text-fg hover:bg-sunk",
};

export function ButtonLink({ href, variant = "primary", className, children, ...p }: ComponentProps<typeof Link> & { variant?: keyof typeof btn }) {
  const external = typeof href === "string" && /^https?:/.test(href);
  return (
    <Link
      href={href}
      className={cx("inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors", btn[variant], className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...p}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}

export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "ok" | "warn" }) {
  const tones = {
    neutral: "border-line bg-sunk text-muted",
    accent: "border-transparent bg-accent-soft text-accent-text",
    ok: "border-ok/40 text-ok",
    warn: "border-warn/50 text-warn",
  };
  return <span className={cx("inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export const STATUS_LABEL = { live: "Live", "in-progress": "In progress", experimental: "Experimental", archived: "Archived" } as const;
export const KIND_LABEL = { portfolio: "Portfolio project", professional: "Professional work", personal: "Personal project" } as const;

export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const external = /^https?:/.test(href);
  return (
    <Link href={href} className={cx("font-medium text-accent-text underline decoration-accent/40 hover:decoration-accent", className)} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
      {external && <span aria-hidden="true"> ↗</span>}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}
