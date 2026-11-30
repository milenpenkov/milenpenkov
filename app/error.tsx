"use client";

import Link from "next/link";

export default function ErrorBoundary({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8" role="alert">
      <h1 className="font-serif text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3 text-muted">This part of the page failed to load. The rest of the site is unaffected.</p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={reset} className="min-h-11 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg">Try again</button>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-sm">Home</Link>
      </div>
    </div>
  );
}
