import type { Metadata } from "next";
import Link from "next/link";
import { getAlumni, getFacets, type Filters } from "@/lib/db";
import { PageHead } from "@/components/chrome";
import { Avatar } from "@/components/avatar";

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

  return (
    <>
      <PageHead eyebrow="Directory" title="Find your people" sub="Browse ODASBS graduates by country, field and graduation year." />
      <div className="wrap grid gap-8 py-10 lg:grid-cols-[17rem_1fr] lg:gap-12">
        <aside>
          <input type="checkbox" id="filters-toggle" className="peer sr-only" defaultChecked={active.length > 0} />
          <label
            htmlFor="filters-toggle"
            className="panel flex min-h-11 cursor-pointer items-center justify-between px-4 text-sm font-bold peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-odaa-600 lg:hidden"
          >
            Filters
            {active.length > 0 && <span className="badge !bg-odaa-800 !text-white">{active.length} active</span>}
          </label>
          <form role="search" className="mt-3 hidden space-y-4 peer-checked:block lg:sticky lg:top-24 lg:mt-0 lg:block">
            <div>
              <label className="label" htmlFor="q">Search</label>
              <input id="q" name="q" type="search" defaultValue={f.q} placeholder="Name, job, employer, city" className="field" />
            </div>
            <div>
              <label className="label" htmlFor="country">Country</label>
              <select id="country" name="country" defaultValue={f.country ?? ""} className="field">
                <option value="">All countries</option>
                {facets.countries.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="field">Field</label>
              <select id="field" name="field" defaultValue={f.field ?? ""} className="field">
                <option value="">All fields</option>
                {facets.fields.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <fieldset>
              <legend className="label">Graduation year</legend>
              <div className="grid grid-cols-2 gap-2">
                <select name="from" defaultValue={f.from ?? ""} className="field" aria-label="From year">
                  <option value="">From</option>
                  {[...years].reverse().map((y) => <option key={y}>{y}</option>)}
                </select>
                <select name="to" defaultValue={f.to ?? ""} className="field" aria-label="To year">
                  <option value="">To</option>
                  {years.map((y) => <option key={y}>{y}</option>)}
                </select>
              </div>
            </fieldset>
            <div>
              <label className="label" htmlFor="school">Campus</label>
              <select id="school" name="school" defaultValue={f.school ?? ""} className="field">
                <option value="">All campuses</option>
                {facets.schools.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="sort">Sort by</label>
              <select id="sort" name="sort" defaultValue={f.sort} className="field">
                <option value="newest">Newest graduates</option>
                <option value="oldest">Oldest graduates</option>
                <option value="name">Name (A to Z)</option>
              </select>
            </div>
            <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
              <input type="checkbox" name="mentor" value="1" defaultChecked={f.mentor} className="h-5 w-5 accent-odaa-700" />
              Available as mentor
            </label>
            <div className="flex gap-2">
              <button className="btn btn-primary flex-1">Apply</button>
              <Link href="/directory" className="btn btn-secondary">Reset</Link>
            </div>
          </form>
        </aside>

        <section aria-live="polite">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-muted">
              <b className="text-ink">{list.length}</b> of {facets.total} alumni
            </p>
            {active.map(([k, v]) => (
              <Link key={k} href={without(k)} aria-label={`Remove filter ${v}`} className="inline-flex min-h-8 items-center rounded-md bg-odaa-100 px-3 text-xs font-bold text-odaa-800 hover:bg-odaa-200">
                {v} <span aria-hidden className="ml-1.5">×</span>
              </Link>
            ))}
          </div>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((a) => (
              <li key={a.id}>
                <Link href={`/directory/${a.id}`} className="panel group flex h-full flex-col p-5 transition-colors hover:border-odaa-600">
                  <div className="flex items-start justify-between">
                    <Avatar name={a.name} />
                    {a.mentor && <span className="badge">Mentor</span>}
                  </div>
                  <h3 className="mt-4 font-bold text-odaa-900 group-hover:text-odaa-600">{a.name}</h3>
                  <p className="text-sm">{a.profession}</p>
                  <p className="text-sm text-muted">{a.employer}</p>
                  <p className="mt-auto border-t border-line pt-3 text-xs text-muted [margin-top:1rem]">
                    {a.city}, {a.country} · Class of {a.batch}
                  </p>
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
