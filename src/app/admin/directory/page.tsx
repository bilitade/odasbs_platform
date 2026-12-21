import { FIRST_YEAR } from "@/lib/form";
import Link from "next/link";
import { Empty, Flash, ListHead } from "@/components/admin-ui";
import { FilterForm, Pagination, SearchBox, Sel, SortTh } from "@/components/admin-list";
import { BulkButton, SelectAll } from "@/components/bulk";
import { link, paging } from "@/lib/admin-list";
import { listAlumni } from "@/lib/admin-queries";
import { FIELDS } from "@/lib/form";
import { getPool } from "@/lib/pool";
import { bulkAlumni } from "../actions";

export const metadata = { title: "Directory" };
const BASE = "/admin/directory";

type Row = { id: number; name: string; batch: number; school: string; profession: string; employer: string; city: string; country: string; field: string; mentor: boolean; consent: boolean; account_email: string | null };

export default async function Directory({ searchParams }: PageProps<"/admin/directory">) {
  const sp = await searchParams;
  const pg = paging(sp);
  const { rows, total, sort, dir } = (await listAlumni(sp, pg)) as { rows: Row[]; total: number; sort: string; dir: string };
  const q = (col: string) => getPool().query(`SELECT DISTINCT ${col} AS v FROM alumni WHERE ${col} <> '' ORDER BY 1`).then((r) => r.rows.map((x) => x.v as string));
  const [countries, fields] = await Promise.all([q("country"), q("field")]);
  const back = link(BASE, sp, { page: typeof sp.page === "string" ? sp.page : undefined });
  const v = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const th = { base: BASE, sp, sort, dir };

  return (
    <>
      <ListHead title="Directory" sub="Every alumni record. Visitors only see the ones marked visible." href="/admin/directory/new" cta="Add an alumnus" />
      <Flash msg={sp.msg} />

      <FilterForm base={BASE} sp={sp} exportKind="alumni">
        <SearchBox value={v("q")} placeholder="Name, city, employer, email…" />
        <Sel name="country" label="Country" value={v("country")} options={countries} />
        <Sel name="field" label="Field" value={v("field")} options={[...new Set([...FIELDS, ...fields])].sort()} />
        <Sel name="school" label="Campus" value={v("school")} options={["Adama", "Bishoftu"]} />
        <Sel name="vis" label="Visibility" value={v("vis")} options={[["visible", "Visible"], ["hidden", "Hidden"]]} />
        <Sel name="link" label="Account" value={v("link")} options={[["linked", "Has an account"], ["unlinked", "No account"]]} />
        <div>
          <label className="label !text-xs" htmlFor="f-from">Class from</label>
          <input id="f-from" name="from" type="number" min={FIRST_YEAR} max={2100} defaultValue={v("from")} className="field !min-h-[38px] !text-sm" />
        </div>
        <div>
          <label className="label !text-xs" htmlFor="f-to">Class to</label>
          <input id="f-to" name="to" type="number" min={FIRST_YEAR} max={2100} defaultValue={v("to")} className="field !min-h-[38px] !text-sm" />
        </div>
        <label className="flex min-h-10 items-center gap-2 self-end text-sm font-semibold">
          <input type="checkbox" name="mentor" value="1" defaultChecked={v("mentor") === "1"} className="h-4 w-4 accent-odaa-700" /> Mentors only
        </label>
      </FilterForm>

      <form action={bulkAlumni}>
        <input type="hidden" name="back" value={back} />
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-muted">With selected:</span>
          <BulkButton op="show">Make visible</BulkButton>
          <BulkButton op="hide">Hide</BulkButton>
          <BulkButton op="delete" danger confirm="Delete {n} records from the directory? This cannot be undone.">Delete</BulkButton>
        </div>

        {rows.length === 0 ? <Empty>No records match these filters.</Empty> : (
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[56rem] text-[0.8125rem]">
              <thead className="border-b border-line bg-odaa-50">
                <tr>
                  <th scope="col" className="w-9 px-3 py-2"><SelectAll name="ids" /></th>
                  <SortTh {...th} col="name">Name</SortTh>
                  <SortTh {...th} col="class">Class</SortTh>
                  <th scope="col" className="px-3 py-2 text-left text-[0.6875rem] font-bold uppercase tracking-wider text-muted">Campus</th>
                  <SortTh {...th} col="country">Location</SortTh>
                  <SortTh {...th} col="field">Field</SortTh>
                  <th scope="col" className="px-3 py-2 text-left text-[0.6875rem] font-bold uppercase tracking-wider text-muted">Account</th>
                  <th scope="col" className="px-3 py-2 text-left text-[0.6875rem] font-bold uppercase tracking-wider text-muted">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((a) => (
                  <tr key={a.id} className="hover:bg-odaa-50/60">
                    <td className="px-3 py-2"><input type="checkbox" name="ids" value={a.id} aria-label={`Select ${a.name}`} className="h-4 w-4 accent-odaa-700" /></td>
                    <td className="px-3 py-2">
                      <Link href={`/admin/directory/${a.id}`} className="font-bold text-odaa-900 hover:text-odaa-600">{a.name}</Link>
                      <span className="block text-xs text-muted">{a.profession}{a.employer ? ` · ${a.employer}` : ""}</span>
                    </td>
                    <td className="px-3 py-2 tabular-nums">{a.batch}</td>
                    <td className="px-3 py-2">{a.school}</td>
                    <td className="px-3 py-2">{[a.city, a.country].filter(Boolean).join(", ")}</td>
                    <td className="px-3 py-2">{a.field}</td>
                    <td className="max-w-48 truncate px-3 py-2 text-xs text-muted" title={a.account_email ?? ""}>{a.account_email ?? "None"}</td>
                    <td className="px-3 py-2">
                      <span className="flex flex-wrap gap-1.5">
                        <span className={`badge ${a.consent ? "" : "!bg-slate-100 !text-slate-600"}`}>{a.consent ? "Visible" : "Hidden"}</span>
                        {a.mentor && <span className="badge !bg-oro-gold/25 !text-odaa-900">Mentor</span>}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </form>
      <Pagination base={BASE} sp={sp} total={total} page={pg.page} size={pg.size} />
    </>
  );
}
