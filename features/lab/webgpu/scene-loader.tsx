"use client";

import dynamic from "next/dynamic";
import type { Diagram } from "@/lib/schemas";

const Scene = dynamic(() => import("./architecture-scene").then((m) => m.ArchitectureScene), {
  ssr: false,
  loading: () => <div className="grid h-[420px] place-items-center rounded-xl border border-line text-sm text-muted sm:h-[480px]">Loading 3D view…</div>,
});

export function SceneLoader({ diagram }: { diagram: Diagram }) {
  return <Scene diagram={diagram} />;
}
