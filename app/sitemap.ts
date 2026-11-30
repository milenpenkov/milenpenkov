import type { MetadataRoute } from "next";
import { publicProjects, SITE_URL } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/experience", "/projects", "/resume", "/lab", "/lab/webgpu", "/lab/wasm", "/lab/local-ai", "/assistant", "/contact", "/privacy"];
  const lastModified = new Date("2026-11-29");
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, lastModified, priority: p === "" ? 1 : 0.7 })),
    ...publicProjects.map((p) => ({ url: `${SITE_URL}/projects/${p.slug}`, lastModified, priority: 0.8 })),
  ];
}
