import Link from "next/link";
import { ConfirmForm } from "@/components/confirm-form";
import { Empty, Flash, ListHead } from "@/components/admin-ui";
import { getPool } from "@/lib/pool";
import { requireAdmin } from "@/lib/viewer";
import { approveMember, deleteMember, rejectMember, relinkMember, reopenMember, setRole } from "../actions";

export const metadata = { title: "Members" };

type Row = {
  id: string; name: string; email: string; role: string; status: string; createdAt: Date; providers: string[] | null;
  batch: number | null; school: string | null; country: string | null; city: string | null; profession: string | null;
  employer: string | null; note: string | null; linked_id: number | null; linked_name: string | null; linked_batch: number | null;
};
type Free = { id: number; name: string; batch: number; school: string };

const tabs = ["pending", "approved", "rejected", "all"] as const;

const score = (user: string, a: string) => {
  const t = user.toLowerCase().split(/\s+/).filter((x) => x.length > 1);
  const n = a.toLowerCase();
  return t.filter((x) => n.includes(x)).length;
};

export default async function Members({ searchParams }: PageProps<"/admin/members">) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const status = tabs.find((t) => t === sp.status) ?? "pending";
  const pool = getPool();

  const rows = (await pool.query(
    `SELECT u.id, u.name, u.email, u.role, u.status, u."createdAt",
            (SELECT array_agg(a."providerId") FROM account a WHERE a."userId" = u.id) AS providers,
            p.batch, p.school, p.country, p.city, p.profession, p.employer, p.note,
            l.id AS linked_id, l.name AS linked_name, l.batch AS linked_batch
     FROM "user" u
     LEFT JOIN applications p ON p.user_id = u.id
     LEFT JOIN alumni l ON l.user_id = u.id
     WHERE ($1 = 'all' OR u.status = $1)
     ORDER BY u."createdAt" DESC LIMIT 200`, [status])).rows as Row[];
  const free = (await pool.query(`SELECT id, name, batch, school FROM alumni WHERE user_id IS NULL ORDER BY name`)).rows as Free[];
  const counts = Object.fromEntries((await pool.query(`SELECT status, count(*)::int AS n FROM "user" GROUP BY status`)).rows.map((r) => [r.status, r.n]));

  return (
    <>
      <ListHead title="Members" sub="Approve sign-ups and connect each account to its alumni record." />
      <Flash msg={sp.msg} />
      <div role="tablist" className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t} href={`/admin/members?status=${t}`} aria-current={t === status ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-bold capitalize ${t === status ? "border-odaa-800 bg-odaa-800 text-white" : "border-line text-ink/75 hover:border-odaa-600"}`}>
            {t}{t !== "all" && counts[t] ? ` · ${counts[t]}` : ""}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? <Empty>Nobody here right now.</Empty> : (
        <ul className="space-y-4">
          {rows.map((r) => {
            const ranked = [...free].sort((a, b) => score(r.name, b.name) - score(r.name, a.name));
            const best = ranked[0] && score(r.name, ranked[0].name) >= 2 ? String(ranked[0].id) : r.batch ? "new" : "none";
            const self = r.id === me.id;
            return (
              <li key={r.id} className="panel p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-lg font-bold text-odaa-900">
                      {r.name}
                      {r.role === "admin" && <span className="badge !bg-oro-gold/25 !text-odaa-900">Admin</span>}
                      <span className="badge capitalize">{r.status}</span>
                    </p>
                    <p className="break-all text-sm text-muted">{r.email} · {(r.providers ?? []).map((p) => (p === "credential" ? "Email" : "Google")).join(", ") || "No sign-in method"} · joined {r.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                </div>

                {r.batch ? (
                  <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                    <div><dt className="inline font-bold">Class: </dt><dd className="inline">{r.batch}, {r.school} campus</dd></div>
                    <div><dt className="inline font-bold">Lives in: </dt><dd className="inline">{[r.city, r.country].filter(Boolean).join(", ")}</dd></div>
                    <div><dt className="inline font-bold">Does: </dt><dd className="inline">{[r.profession, r.employer].filter(Boolean).join(" · ") || "-"}</dd></div>
                    {r.note && <div className="sm:col-span-2"><dt className="inline font-bold">Note: </dt><dd className="inline">{r.note}</dd></div>}
                  </dl>
                ) : r.role !== "admin" && <p className="mt-4 text-sm text-muted">Has not submitted details yet.</p>}

                {r.linked_id && (
                  <p className="mt-3 text-sm">Linked to <Link href={`/admin/directory/${r.linked_id}`} className="font-bold text-odaa-800 underline underline-offset-4">{r.linked_name}</Link> (class of {r.linked_batch})</p>
                )}

                <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-line pt-5">
                  {(r.status === "pending" || r.status === "approved") && (
                    <form action={r.status === "pending" ? approveMember : relinkMember} className="flex flex-wrap items-end gap-3">
                      <input type="hidden" name="userId" value={r.id} />
                      <div>
                        <label className="label" htmlFor={`l-${r.id}`}>Alumni record</label>
                        <select id={`l-${r.id}`} name="link" defaultValue={r.status === "approved" ? (r.linked_id ? String(r.linked_id) : "none") : best} className="field max-w-72">
                          {r.status === "approved" && r.linked_id && <option value={r.linked_id}>Keep: {r.linked_name}</option>}
                          <option value="none">Do not link</option>
                          {r.batch && <option value="new">Create a new record from their details</option>}
                          <optgroup label="Unlinked records">
                            {ranked.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.batch} · {a.school}</option>)}
                          </optgroup>
                        </select>
                      </div>
                      <button className="btn btn-primary !min-h-10 text-sm">{r.status === "pending" ? "Approve" : "Update link"}</button>
                    </form>
                  )}
                  {r.status === "pending" && r.role !== "admin" && (
                    <form action={rejectMember}><input type="hidden" name="userId" value={r.id} /><button className="btn btn-secondary !min-h-10 text-sm">Decline</button></form>
                  )}
                  {r.status !== "pending" && r.role !== "admin" && (
                    <form action={reopenMember}><input type="hidden" name="userId" value={r.id} /><input type="hidden" name="back" value={status} /><button className="btn btn-secondary !min-h-10 text-sm">Move to pending</button></form>
                  )}
                  {r.status === "approved" && !self && (
                    <form action={setRole}>
                      <input type="hidden" name="userId" value={r.id} />
                      <input type="hidden" name="role" value={r.role === "admin" ? "member" : "admin"} />
                      <button className="btn btn-secondary !min-h-10 text-sm">{r.role === "admin" ? "Remove admin" : "Make admin"}</button>
                    </form>
                  )}
                  {!self && (
                    <ConfirmForm action={deleteMember} message={`Delete the account of ${r.name}? Their alumni record is kept but unlinked.`} className="ml-auto">
                      <input type="hidden" name="userId" value={r.id} /><input type="hidden" name="back" value={status} />
                      <button className="px-2 text-sm font-bold text-oro-red hover:underline">Delete account</button>
                    </ConfirmForm>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
