import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmForm } from "@/components/confirm-form";
import { Flash } from "@/components/admin-ui";
import { getPool } from "@/lib/pool";
import { requireAdmin } from "@/lib/viewer";
import { approveMember, deleteMember, rejectMember, relinkMember, reopenMember, setRole } from "../../actions";

export const metadata = { title: "Member" };

type Free = { id: number; name: string; batch: number; school: string };
const score = (user: string, a: string) => {
  const t = user.toLowerCase().split(/\s+/).filter((x) => x.length > 1);
  return t.filter((x) => a.toLowerCase().includes(x)).length;
};

export default async function Member({ params, searchParams }: PageProps<"/admin/members/[id]">) {
  const me = await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const pool = getPool();
  const r = (await pool.query(
    `SELECT u.id, u.name, u.email, u.role, u.status, u."createdAt",
            (SELECT array_agg(a."providerId") FROM account a WHERE a."userId" = u.id) AS providers,
            p.batch, p.school, p.country, p.city, p.profession, p.employer, p.note,
            l.id AS linked_id, l.name AS linked_name, l.batch AS linked_batch
     FROM "user" u LEFT JOIN applications p ON p.user_id = u.id LEFT JOIN alumni l ON l.user_id = u.id WHERE u.id = $1`, [id])).rows[0];
  if (!r) notFound();
  const free = (await pool.query(`SELECT id, name, batch, school FROM alumni WHERE user_id IS NULL ORDER BY name`)).rows as Free[];
  const ranked = [...free].sort((a, b) => score(r.name, b.name) - score(r.name, a.name));
  const best = ranked[0] && score(r.name, ranked[0].name) >= 2 ? String(ranked[0].id) : r.batch ? "new" : "none";
  const self = r.id === me.id;

  return (
    <>
      <Link href="/admin/members" className="mb-6 inline-block text-sm font-bold text-odaa-800 underline underline-offset-4">← Back to members</Link>
      <Flash msg={sp.msg} />
      <div className="panel p-5 sm:p-8">
        <p className="flex flex-wrap items-center gap-2 text-xl font-bold text-odaa-900">
          {r.name}
          {r.role === "admin" && <span className="badge !bg-oro-gold/25 !text-odaa-900">Admin</span>}
          <span className="badge capitalize">{r.status}</span>
        </p>
        <p className="break-all text-sm text-muted">{r.email} · {(r.providers ?? []).map((p: string) => (p === "credential" ? "Email" : "Google")).join(", ") || "No sign-in method"} · joined {r.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>

        {r.batch ? (
          <dl className="mt-6 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            <div><dt className="text-muted">Class</dt><dd className="font-bold">{r.batch}, {r.school} campus</dd></div>
            <div><dt className="text-muted">Lives in</dt><dd className="font-bold">{[r.city, r.country].filter(Boolean).join(", ")}</dd></div>
            <div><dt className="text-muted">Does</dt><dd className="font-bold">{[r.profession, r.employer].filter(Boolean).join(" · ") || "-"}</dd></div>
            {r.note && <div className="sm:col-span-2"><dt className="text-muted">Note to the committee</dt><dd className="font-bold">{r.note}</dd></div>}
          </dl>
        ) : r.role !== "admin" && <p className="mt-6 text-sm text-muted">Has not submitted details yet.</p>}

        {r.linked_id && (
          <p className="mt-5 text-sm">Linked to <Link href={`/admin/directory/${r.linked_id}`} className="font-bold text-odaa-800 underline underline-offset-4">{r.linked_name}</Link> (class of {r.linked_batch})</p>
        )}

        <div className="mt-6 flex flex-wrap items-end gap-3 border-t border-line pt-6">
          {(r.status === "pending" || r.status === "approved") && (
            <form action={r.status === "pending" ? approveMember : relinkMember} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="userId" value={r.id} />
              <div>
                <label className="label" htmlFor="link">Alumni record</label>
                <select id="link" name="link" defaultValue={r.status === "approved" ? (r.linked_id ? String(r.linked_id) : "none") : best} className="field max-w-72">
                  {r.status === "approved" && r.linked_id && <option value={r.linked_id}>Keep: {r.linked_name}</option>}
                  <option value="none">Do not link</option>
                  {r.batch && <option value="new">Create a new record from their details</option>}
                  <optgroup label="Unlinked records">
                    {ranked.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.batch} · {a.school}</option>)}
                  </optgroup>
                </select>
              </div>
              <button className="btn btn-primary !min-h-[38px] text-sm">{r.status === "pending" ? "Approve" : "Update link"}</button>
            </form>
          )}
          {r.status === "pending" && r.role !== "admin" && (
            <form action={rejectMember}><input type="hidden" name="userId" value={r.id} /><button className="btn btn-secondary !min-h-[38px] text-sm">Decline</button></form>
          )}
          {r.status !== "pending" && r.role !== "admin" && (
            <form action={reopenMember}><input type="hidden" name="userId" value={r.id} /><input type="hidden" name="back" value={r.status} /><button className="btn btn-secondary !min-h-[38px] text-sm">Move to pending</button></form>
          )}
          {r.status === "approved" && !self && (
            <form action={setRole}>
              <input type="hidden" name="userId" value={r.id} />
              <input type="hidden" name="role" value={r.role === "admin" ? "member" : "admin"} />
              <button className="btn btn-secondary !min-h-[38px] text-sm">{r.role === "admin" ? "Remove admin" : "Make admin"}</button>
            </form>
          )}
          {!self && (
            <ConfirmForm action={deleteMember} message={`Delete the account of ${r.name}? Their alumni record is kept but unlinked.`} className="ml-auto">
              <input type="hidden" name="userId" value={r.id} /><input type="hidden" name="back" value="all" />
              <button className="px-2 text-sm font-bold text-oro-red hover:underline">Delete account</button>
            </ConfirmForm>
          )}
        </div>
      </div>
    </>
  );
}
