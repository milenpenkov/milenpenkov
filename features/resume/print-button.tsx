"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-elev px-4 text-sm font-medium hover:border-fg/40">
      Print
    </button>
  );
}
