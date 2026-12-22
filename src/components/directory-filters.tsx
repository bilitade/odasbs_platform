"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Values = { q?: string; country?: string; field?: string; school?: string; from?: number; to?: number; mentor: boolean; sort: string };

// Search and filters that update the results as you go (no Apply button), with the URL kept in sync
// so every view is shareable. On small screens the filters fold behind one toggle; search stays visible.
export function DirectoryFilters({ countries, fields, schools, years, values, activeCount }: {
  countries: string[]; fields: string[]; schools: string[]; years: number[]; values: Values; activeCount: number;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(activeCount > 0 && !values.q);
  const [pending, start] = useTransition();

  function go() {
    const p = new URLSearchParams();
    for (const [k, v] of new FormData(form.current!)) {
      const s = typeof v === "string" ? v.trim() : "";
      if (s && !(k === "sort" && s === "newest")) p.set(k, s);
    }
    start(() => router.replace(p.size ? `/directory?${p}` : "/directory", { scroll: false }));
  }

  function onChange(e: React.ChangeEvent<HTMLFormElement>) {
    clearTimeout(timer.current);
    if ((e.target as unknown as HTMLInputElement).type === "search") timer.current = setTimeout(go, 350);
    else go();
  }

  function reset() {
    const f = form.current!;
    f.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select").forEach((el) => {
      if (el instanceof HTMLInputElement && el.type === "checkbox") el.checked = false;
      else el.value = el.name === "sort" ? "newest" : "";
    });
    go();
  }

  const sel = "field btn-sm !text-sm";
  return (
    <form
      ref={form}
      role="search"
      onChange={onChange}
      onSubmit={(e) => { e.preventDefault(); clearTimeout(timer.current); go(); }}
      aria-busy={pending}
      className="panel p-3 sm:p-4"
    >
      <div className="flex gap-2">
        <div className="relative flex-1">
          <svg className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="9" cy="9" r="6" /><path d="M14 14l4 4" />
          </svg>
          <label htmlFor="q" className="sr-only">Search alumni</label>
          <input id="q" name="q" type="search" defaultValue={values.q} placeholder="Search name, job, city or country" className="field !pl-11" />
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="filter-fields"
          className="btn btn-secondary shrink-0 !px-4 lg:hidden"
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M3 5h14M6 10h8M9 15h2" /></svg>
          Filters{activeCount > 0 && <span className="rounded-full bg-brand px-1.5 text-[0.7857rem] leading-5 text-white">{activeCount}</span>}
        </button>
      </div>

      <div id="filter-fields" className={`${open ? "grid" : "hidden"} mt-3 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid lg:grid-cols-6`}>
        <div>
          <label className="label !text-xs" htmlFor="country">Country</label>
          <select id="country" name="country" defaultValue={values.country ?? ""} className={sel}>
            <option value="">All</option>{countries.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label !text-xs" htmlFor="field">Field</label>
          <select id="field" name="field" defaultValue={values.field ?? ""} className={sel}>
            <option value="">All</option>{fields.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label !text-xs" htmlFor="school">Campus</label>
          <select id="school" name="school" defaultValue={values.school ?? ""} className={sel}>
            <option value="">All</option>{schools.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label !text-xs" htmlFor="from">Class from</label>
          <select id="from" name="from" defaultValue={values.from ?? ""} className={sel}>
            <option value="">Any</option>{[...years].reverse().map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label className="label !text-xs" htmlFor="to">Class to</label>
          <select id="to" name="to" defaultValue={values.to ?? ""} className={sel}>
            <option value="">Any</option>{years.map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label className="label !text-xs" htmlFor="sort">Sort</label>
          <select id="sort" name="sort" defaultValue={values.sort} className={sel}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A to Z</option>
          </select>
        </div>

        <div className="col-span-full flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex cursor-pointer items-center">
            <input type="checkbox" name="mentor" value="1" defaultChecked={values.mentor} className="peer sr-only" />
            <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink/80 transition-colors peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-odaa-600">
              Available as mentor
            </span>
          </label>
          {activeCount > 0 && (
            <button type="button" onClick={reset} className="text-sm font-bold text-odaa-800 underline underline-offset-4 hover:text-odaa-600">Clear all</button>
          )}
        </div>
      </div>
    </form>
  );
}
