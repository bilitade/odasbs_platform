import Link from "next/link";
import { Empty, Flash, ListHead } from "@/components/admin-ui";
import { FilterForm, Pagination, SearchBox, Sel, SortTh } from "@/components/admin-list";
import { BulkButton, SelectAll } from "@/components/bulk";
import { link, one, paging } from "@/lib/admin-list";
import { listMembers } from "@/lib/admin-queries";
import { getPool } from "@/lib/pool";
import { bulkMembers } from "../actions";

export const metadata = { title: "Members" };
const BASE = "/admin/members";
const tabs = ["pending", "approved", "rejected", "all"] as const;

type Row = {
  id: string; name: string; email: string; role: string; status: string; createdAt: Date; providers: string[] | null;
  batch: number | null; school: string | null; country: string | null; linked_id: number | null; linked_name: string | null;
};
const statusTone: Record<string, string> = { pending: "!bg-amber-100 !text-amber-800", approved: "", rejected: "!bg-red-100 !text-oro-red" };

export default async function Members({ searchParams }: PageProps<"/admin/members">) {
  const sp = await searchParams;
  const status = tabs.find((t) => t === one(sp.status)) ?? "pending";
  const sp2 = { ...sp, status };
  const pg = paging(sp);
  const { rows, total, sort, dir } = (await listMembers(sp2, pg)) as { rows: Row[]; total: number; sort: string; dir: string };
  const counts = Object.fromEntries((await getPool().query(`SELECT status, count(*)::int AS n FROM "user" GROUP BY status`)).rows.map((r) => [r.status, r.n]));
  counts.all = Object.values(counts as Record<string, number>).reduce((a, b) => a + b, 0);
  const back = link(BASE, sp2, { page: one(sp.page) });
  const v = (k: string) => one(sp[k]);
  const th = { base: BASE, sp: sp2, sort, dir };

  return (
    <>
      <ListHead title="Members" sub="Approve sign-ups and connect each account to its alumni record." />
      <Flash msg={sp.msg} />

      <div role="tablist" className="mb-3 flex flex-wrap gap-1.5">
        {tabs.map((t) => (
          <Link key={t} href={link(BASE, sp2, { status: t })} aria-current={t === status ? "page" : undefined}
            className={`rounded-full border px-3 py-1 text-[0.8125rem] font-bold capitalize ${t === status ? "border-brand bg-brand text-white" : "border-line text-ink/75 hover:border-odaa-600"}`}>
            {t} · {counts[t] ?? 0}
          </Link>
        ))}
      </div>

      <FilterForm base={BASE} sp={sp2} keep={["status"]} exportKind="members">
        <SearchBox value={v("q")} placeholder="Name, email, country, record…" />
        <Sel name="role" label="Role" value={v("role")} options={[["member", "Members"], ["admin", "Admins"]]} />
        <Sel name="method" label="Signed up with" value={v("method")} options={[["google", "Google"], ["email", "Email"]]} />
        <Sel name="applied" label="Details sent" value={v("applied")} options={[["yes", "Yes"], ["no", "Not yet"]]} />
        <Sel name="link" label="Alumni record" value={v("link")} options={[["linked", "Linked"], ["unlinked", "Not linked"]]} />
      </FilterForm>

      <form action={bulkMembers}>
        <input type="hidden" name="back" value={back} />
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-muted">With selected:</span>
          <BulkButton op="approve" confirm="Approve {n} accounts without linking an alumni record? You can link each one afterwards.">Approve</BulkButton>
          <BulkButton op="decline" confirm="Decline {n} accounts?">Decline</BulkButton>
          <BulkButton op="pending">Move to pending</BulkButton>
        </div>

        {rows.length === 0 ? <Empty>Nobody matches these filters.</Empty> : (
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[52rem] text-[0.8125rem]">
              <thead className="border-b border-line bg-odaa-50">
                <tr>
                  <th scope="col" className="w-9 px-3 py-2"><SelectAll name="ids" /></th>
                  <SortTh {...th} col="name">Person</SortTh>
                  <SortTh {...th} col="status">Status</SortTh>
                  <th scope="col" className="px-3 py-2 text-left text-[0.7857rem] font-bold uppercase tracking-wider text-muted">Signed up with</th>
                  <SortTh {...th} col="class">Class</SortTh>
                  <SortTh {...th} col="country">Country</SortTh>
                  <th scope="col" className="px-3 py-2 text-left text-[0.7857rem] font-bold uppercase tracking-wider text-muted">Alumni record</th>
                  <SortTh {...th} col="joined">Joined</SortTh>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-odaa-50/60">
                    <td className="px-3 py-2">
                      {r.role !== "admin" && <input type="checkbox" name="ids" value={r.id} aria-label={`Select ${r.name}`} className="h-4 w-4 accent-odaa-700" />}
                    </td>
                    <td className="px-3 py-2">
                      <Link href={`/admin/members/${r.id}`} className="font-bold text-odaa-900 hover:text-odaa-600">{r.name}</Link>
                      {r.role === "admin" && <span className="badge ml-2 !bg-oro-gold/25 !text-odaa-900">Admin</span>}
                      <span className="block break-all text-xs text-muted">{r.email}</span>
                    </td>
                    <td className="px-3 py-2"><span className={`badge capitalize ${statusTone[r.status] ?? ""}`}>{r.status}</span></td>
                    <td className="px-3 py-2 text-xs">{(r.providers ?? []).map((p) => (p === "credential" ? "Email" : "Google")).join(", ") || "-"}</td>
                    <td className="px-3 py-2 tabular-nums">{r.batch ? `${r.batch}` : <span className="text-muted">-</span>}{r.school ? <span className="block text-xs text-muted">{r.school}</span> : null}</td>
                    <td className="px-3 py-2">{r.country ?? <span className="text-muted">-</span>}</td>
                    <td className="px-3 py-2">{r.linked_id ? <Link href={`/admin/directory/${r.linked_id}`} className="text-odaa-800 underline underline-offset-4">{r.linked_name}</Link> : <span className="text-muted">None</span>}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-xs text-muted">{r.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </form>
      <Pagination base={BASE} sp={sp2} total={total} page={pg.page} size={pg.size} />
    </>
  );
}
