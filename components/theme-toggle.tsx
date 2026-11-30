"use client";

import { useSyncExternalStore } from "react";

type Mode = "light" | "dark" | "system";
const ORDER: Mode[] = ["system", "light", "dark"];
const LABEL: Record<Mode, string> = { system: "System theme", light: "Light theme", dark: "Dark theme" };

function apply(mode: Mode) {
  const dark = mode === "dark" || (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

const listeners = new Set<() => void>();
function read(): Mode {
  const v = localStorage.getItem("theme");
  return v === "light" || v === "dark" ? v : "system";
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => { if (read() === "system") apply("system"); };
  mq.addEventListener("change", onSystem);
  return () => { listeners.delete(cb); mq.removeEventListener("change", onSystem); };
}

export function ThemeToggle() {
  const mode = useSyncExternalStore(subscribe, read, () => "system" as Mode);

  const next = () => {
    const m = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length]!;
    localStorage.setItem("theme", m);
    apply(m);
    listeners.forEach((l) => l());
  };

  return (
    <button type="button" onClick={next} className="inline-flex size-11 items-center justify-center rounded-lg text-muted hover:bg-sunk hover:text-fg" aria-label={`${LABEL[mode]}. Switch theme`} title={LABEL[mode]}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        {mode === "light" && (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>)}
        {mode === "dark" && <path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.6 6.6 0 0 0 9.7 9.7z" />}
        {mode === "system" && (<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>)}
      </svg>
    </button>
  );
}

/** Inline, render-blocking script that sets the theme before first paint (prevents a flash). */
export const themeScript =
  '(function(){try{var m=localStorage.getItem("theme")||"system";var d=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light"}catch(e){}})();';
