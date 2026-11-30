"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "./ui";

export function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {items.map((n) => {
        const active = path === n.href || path.startsWith(`${n.href}/`);
        return (
          <li key={n.href}>
            <Link href={n.href} prefetch={n.href === "/assistant" || n.href === "/lab" ? false : undefined} aria-current={active ? "page" : undefined} className={cx("inline-flex min-h-11 items-center rounded-lg px-3 text-sm transition-colors hover:text-fg", active ? "font-medium text-fg" : "text-muted")}>
              {n.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
