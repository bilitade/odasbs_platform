"use client";

import { useState } from "react";

// On phones the extra filters fold away behind a button; from the sm breakpoint up they are always shown.
export function MoreFilters({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="col-span-full flex items-center gap-2 text-sm font-bold text-odaa-800 sm:hidden">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M3 5h14M6 10h8M9 15h2" /></svg>
        {open ? "Fewer filters" : "More filters"}
      </button>
      <div className={`col-span-full grid-cols-2 gap-3 sm:contents ${open ? "grid" : "hidden"}`}>{children}</div>
    </>
  );
}
