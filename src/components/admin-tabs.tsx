"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/members", label: "Members" },
  { href: "/admin/directory", label: "Directory" },
  { href: "/admin/news", label: "News" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/opportunities", label: "Opportunities" },
];

export function AdminTabs({ pending }: { pending: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="wrap -mb-px flex gap-1 overflow-x-auto">
      {tabs.map((t) => {
        const on = t.exact ? path === t.href : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-2.5 py-2.5 text-[0.8125rem] font-bold transition-colors ${
              on ? "border-oro-gold text-odaa-900" : "border-transparent text-muted hover:text-odaa-700"
            }`}
          >
            {t.label}
            {t.label === "Members" && pending > 0 && (
              <span className="rounded-full bg-oro-red px-1.5 text-[0.7857rem] leading-5 text-white">{pending}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
