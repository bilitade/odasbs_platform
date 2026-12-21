import type { Metadata } from "next";
import Link from "next/link";
import { getAlumni, getFacets, type Filters } from "@/lib/db";
import { PageHead } from "@/components/chrome";
import { Avatar } from "@/components/avatar";
import { DirectoryFilters } from "@/components/directory-filters";

export const metadata: Metadata = { title: "Directory" };
export const dynamic = "force-dynamic";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | undefined) => (v && /^\d{4}$/.test(v) ? Number(v) : undefined);

export default async function Directory({ searchParams }: PageProps<"/directory">) {
  const sp = await searchParams;
  const sortRaw = one(sp.sort);
  const f: Filters = {
    q: one(sp.q),
    country: one(sp.country),
    field: one(sp.field),
    school: one(sp.school),
    from: num(one(sp.from)),
    to: num(one(sp.to)),
    mentor: one(sp.mentor) === "1",
    sort: sortRaw === "oldest" || sortRaw === "name" ? sortRaw : "newest",
  };
  const [list, facets] = await Promise.all([getAlumni(f), getFacets()]);

  const active: [string, string][] = [];
  if (f.q) active.push(["q", `"${f.q}"`]);
  if (f.country) active.push(["country", f.country]);
  if (f.field) active.push(["field", f.field]);
  if (f.school) active.push(["school", `${f.school} campus`]);
  if (f.from) active.push(["from", `From ${f.from}`]);
  if (f.to) active.push(["to", `Until ${f.to}`]);
  if (f.mentor) active.push(["mentor", "Mentors only"]);
  const without = (key: string) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (k !== key && v) p.set(k, one(v)!);
    return `/directory?${p}`;
  };

  const years: number[] = [];
  for (let y = facets.maxYear; y >= facets.minYear; y--) years.push(y);

  const pin = (
    <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 18s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" /><circle cx="10" cy="8" r="2.2" />
    </svg>
  );

  return (
    <>
      <PageHead eyebrow="Directory" title="Find your people" sub="Browse ODASBS graduates by country, field and graduation year." />
      <div className="wrap py-8 md:py-10">
        <DirectoryFilters
          countries={facets.countries} fields={facets.fields} schools={facets.schools} years={years}
          values={{ q: f.q, country: f.country, field: f.field, school: f.school, from: f.from, to: f.to, mentor: !!f.mentor, sort: f.sort ?? "newest" }}
          activeCount={active.length}
        />

        <section aria-live="polite" className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-muted">
              {active.length > 0 ? <>Showing <b className="text-ink">{list.length}</b> of {facets.total} alumni</> : <><b className="text-ink">{facets.total}</b> alumni</>}
            </p>
            {active.map(([k, v]) => (
              <Link key={k} href={without(k)} aria-label={`Remove filter ${v}`} className="inline-flex min-h-8 items-center rounded-full bg-odaa-100 px-3 text-xs font-bold text-odaa-800 hover:bg-odaa-200">
                {v} <span aria-hidden className="ml-1.5">×</span>
              </Link>
            ))}
          </div>

          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a) => (
              <li key={a.id}>
                <Link href={`/directory/${a.id}`} className="panel group flex h-full flex-col gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-odaa-600 hover:shadow-[0_12px_28px_-18px_rgba(7,46,32,0.5)]">
                  <div className="flex items-center gap-4">
                    <Avatar name={a.name} size={52} />
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-odaa-900 group-hover:text-odaa-600">{a.name}</h3>
                      <p className="truncate text-sm text-ink/80">{a.profession}</p>
                    </div>
                  </div>
                  <p className="line-clamp-1 text-sm text-muted">{a.employer || "\u00a0"}</p>
                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
                    <p className="flex min-w-0 items-start gap-1.5 text-xs text-muted">
                      {pin}<span className="line-clamp-2">{[a.city, a.country].filter(Boolean).join(", ")}</span>
                    </p>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      {a.mentor && <span className="badge !bg-oro-gold/25 !text-odaa-900">Mentor</span>}
                      <span className="text-xs font-bold text-odaa-800">Class of {a.batch}</span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {list.length === 0 && (
            <div className="mt-6 rounded-[10px] border border-dashed border-line px-6 py-16 text-center">
              <p className="font-bold">No alumni match those filters</p>
              <p className="mt-1 text-sm text-muted">Try widening the year range or removing a filter.</p>
              <Link href="/directory" className="link-u mt-4 inline-block text-sm">Clear all filters</Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
