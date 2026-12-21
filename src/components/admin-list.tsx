import Link from "next/link";
import { MoreFilters } from "@/components/more-filters";
import { link, PAGE_SIZES, one, type SP } from "@/lib/admin-list";

export function SortTh({ base, sp, col, sort, dir, children, className = "" }: {
  base: string; sp: SP; col: string; sort: string; dir: string; children: React.ReactNode; className?: string;
}) {
  const on = sort === col;
  const next = on && dir === "asc" ? "desc" : "asc";
  return (
    <th scope="col" aria-sort={on ? (dir === "asc" ? "ascending" : "descending") : "none"} className={`px-3 py-2 text-left text-[0.6875rem] font-bold uppercase tracking-wider text-muted ${className}`}>
      <Link href={link(base, sp, { sort: col, dir: next })} className={`inline-flex items-center gap-1 hover:text-odaa-600 ${on ? "text-odaa-800" : ""}`}>
        {children}
        <span aria-hidden className={on ? "" : "opacity-30"}>{on ? (dir === "asc" ? "↑" : "↓") : "↕"}</span>
      </Link>
    </th>
  );
}

export function Pagination({ base, sp, total, page, size }: { base: string; sp: SP; total: number; page: number; size: number }) {
  const pages = Math.max(1, Math.ceil(total / size));
  const from = total === 0 ? 0 : (page - 1) * size + 1;
  const to = Math.min(total, page * size);
  const nums = [...new Set([1, 2, page - 1, page, page + 1, pages - 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const btn = "inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2.5 text-sm font-bold";
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[0.8125rem]">
      <p className="text-muted" aria-live="polite">
        {total === 0 ? "No results" : <>Showing <b className="text-ink">{from}–{to}</b> of <b className="text-ink">{total}</b></>}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5 text-muted">
          Rows
          {PAGE_SIZES.map((s) => (
            <Link key={s} href={link(base, sp, { size: s === 25 ? undefined : s })}
              className={`rounded-md px-2 py-1 font-bold ${s === size ? "bg-odaa-100 text-odaa-800" : "hover:text-odaa-600"}`}>{s}</Link>
          ))}
        </div>
        {pages > 1 && (
          <nav aria-label="Pagination" className="flex items-center gap-1">
            {page > 1 ? <Link href={link(base, sp, { page: page - 1 })} className={`${btn} border-line hover:border-odaa-600`} aria-label="Previous page">←</Link> : <span className={`${btn} border-line opacity-40`} aria-hidden>←</span>}
            {nums.map((n, i) => (
              <span key={n} className="flex items-center gap-1">
                {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
                <Link href={link(base, sp, { page: n })} aria-current={n === page ? "page" : undefined}
                  className={`${btn} ${n === page ? "border-brand bg-brand text-white" : "border-line hover:border-odaa-600"}`}>{n}</Link>
              </span>
            ))}
            {page < pages ? <Link href={link(base, sp, { page: page + 1 })} className={`${btn} border-line hover:border-odaa-600`} aria-label="Next page">→</Link> : <span className={`${btn} border-line opacity-40`} aria-hidden>→</span>}
          </nav>
        )}
      </div>
    </div>
  );
}

// A GET form: filters live in the URL, so every view can be bookmarked, shared, and exported.
export function FilterForm({ base, sp, keep = [], children, exportKind }: {
  base: string; sp: SP; keep?: string[]; children: React.ReactNode; exportKind: string;
}) {
  const exportHref = `/admin/export/${exportKind}?${new URLSearchParams(
    Object.entries(sp).flatMap(([k, v]) => (one(v) && !["page", "msg", "e", "size"].includes(k) ? [[k, one(v)!]] : [])),
  )}`;
  return (
    <form action={base} className="panel mb-3 p-3">
      {keep.map((k) => one(sp[k]) && <input key={k} type="hidden" name={k} value={one(sp[k])} />)}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {/* The search box is always visible; the rest folds away on phones */}
        {Array.isArray(children) ? (
          <>
            {children[0]}
            <MoreFilters>{children.slice(1)}</MoreFilters>
          </>
        ) : children}
        <div className="col-span-full flex flex-wrap items-end gap-2">
          <button className="btn btn-primary !min-h-[38px] text-sm">Apply filters</button>
          <Link href={base} className="btn btn-secondary !min-h-[38px] text-sm">Reset</Link>
          <a href={exportHref} className="btn btn-secondary !min-h-[38px] text-sm sm:ml-auto" download>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M10 3v10m0 0l-4-4m4 4l4-4M4 17h12" /></svg>
            Export CSV
          </a>
        </div>
      </div>
    </form>
  );
}

export function Sel({ name, label, value, options, all = "All" }: { name: string; label: string; value?: string; options: (string | [string, string])[]; all?: string }) {
  return (
    <div>
      <label className="label !text-xs" htmlFor={`f-${name}`}>{label}</label>
      <select id={`f-${name}`} name={name} defaultValue={value ?? ""} className="field !min-h-[38px] !text-sm">
        <option value="">{all}</option>
        {options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
      </select>
    </div>
  );
}

export function SearchBox({ value, placeholder }: { value?: string; placeholder: string }) {
  return (
    <div className="sm:col-span-2">
      <label className="label !text-xs" htmlFor="f-q">Search</label>
      <input id="f-q" name="q" type="search" defaultValue={value} placeholder={placeholder} className="field !min-h-[38px] !text-sm" />
    </div>
  );
}
