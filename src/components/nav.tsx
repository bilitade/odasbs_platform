"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "./logo";
import { navLinks } from "./links";
import { ThemeToggle } from "./theme-toggle";

export type NavViewer = { name: string; admin: boolean } | null;

export function Nav({ viewer }: { viewer: NavViewer }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/95 backdrop-blur">
      <div className="wrap flex h-14 items-center justify-between">
        <Link href="/" aria-label="ODASBS Alumni home">
          <Brand />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`relative py-4 text-[0.8125rem] font-semibold transition-colors hover:text-odaa-600 ${
                isActive(l.href) ? "text-odaa-800 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-oro-gold" : "text-ink/75"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {viewer ? (
            <>
              {viewer.admin && <Link href="/admin" className="hidden px-2 text-[0.8125rem] font-semibold text-ink/75 hover:text-odaa-600 sm:block">Admin</Link>}
              <Link href="/account" className="btn btn-secondary !min-h-[36px] !px-3.5 text-[0.8125rem] max-sm:hidden">My account</Link>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="hidden px-2 text-[0.8125rem] font-semibold text-ink/75 hover:text-odaa-600 sm:block">Sign in</Link>
              <Link href="/sign-up" className="btn btn-primary !min-h-[36px] !px-3.5 text-[0.8125rem] max-sm:hidden">Join the network</Link>
            </>
          )}
          <button
            type="button"
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-md border border-line lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-line bg-surface lg:hidden">
          <nav aria-label="Mobile" className="wrap flex flex-col py-4">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`border-b border-line py-3 text-lg font-bold ${isActive(l.href) ? "text-odaa-600" : "text-odaa-900"}`}
              >
                {l.label}
              </Link>
            ))}
            {viewer ? (
              <>
                {viewer.admin && <Link href="/admin" className="border-b border-line py-3 text-lg font-bold text-odaa-900">Admin</Link>}
                <Link href="/account" className="btn btn-primary mt-6">My account</Link>
              </>
            ) : (
              <>
                <Link href="/sign-in" className="border-b border-line py-3 text-lg font-bold text-odaa-900">Sign in</Link>
                <Link href="/sign-up" className="btn btn-primary mt-6">Join the network</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
