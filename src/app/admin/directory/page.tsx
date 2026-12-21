import Link from "next/link";
import { ConfirmForm } from "@/components/confirm-form";
import { Empty, Flash, ListHead } from "@/components/admin-ui";
import { getPool } from "@/lib/pool";
import { removeSampleAlumni } from "../actions";

export const metadata = { title: "Directory" };

type Row = { id: number; name: string; batch: number; school: string; profession: string; city: string; country: string; consent: boolean; demo: boolean; email: string | null };

export default async function Directory({ searchParams }: PageProps<"/admin/directory">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const like = q ? `%${q}%` : null;
  const rows = (await getPool().query(
    `SELECT a.id, a.name, a.batch, a.school, a.profession, a.city, a.country, a.consent, a.demo, u.email
     FROM alumni a LEFT JOIN "user" u ON u.id = a.user_id
     WHERE $1::text IS NULL OR a.name ILIKE $1 OR a.city ILIKE $1 OR a.country ILIKE $1 OR a.profession ILIKE $1 OR u.email ILIKE $1
     ORDER BY a.name LIMIT 300`, [like])).rows as Row[];
  const samples = Number((await getPool().query(`SELECT count(*) FROM alumni WHERE demo = true AND user_id IS NULL`)).rows[0].count);

  return (
    <>
      <ListHead title="Directory" sub="Every alumni record. Visitors only see the ones marked visible." href="/admin/directory/new" cta="Add an alumnus" />
      <Flash msg={sp.msg} />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <form className="flex flex-1 gap-2 sm:max-w-md">
          <label htmlFor="q" className="sr-only">Search</label>
          <input id="q" name="q" defaultValue={q} placeholder="Search name, city, country, email" className="field" />
          <button className="btn btn-secondary">Search</button>
        </form>
        {samples > 0 && (
          <ConfirmForm action={removeSampleAlumni} message={`Remove the ${samples} sample records? Real and linked records are kept.`}>
            <button className="text-sm font-bold text-oro-red hover:underline">Remove {samples} sample records</button>
          </ConfirmForm>
        )}
      </div>

      {rows.length === 0 ? <Empty>No records match.</Empty> : (
        <ul className="panel divide-y divide-line">
          {rows.map((a) => (
            <li key={a.id}>
              <Link href={`/admin/directory/${a.id}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 hover:bg-odaa-50">
                <span className="min-w-0">
                  <span className="block font-bold text-odaa-900">{a.name}</span>
                  <span className="block text-sm text-muted">{a.profession} · {a.city ? `${a.city}, ` : ""}{a.country} · class of {a.batch}</span>
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {a.demo && <span className="badge !bg-slate-100 !text-slate-600">Sample</span>}
                  {a.email && <span className="badge !bg-oro-gold/25 !text-odaa-900">Linked: {a.email}</span>}
                  <span className={`badge ${a.consent ? "" : "!bg-slate-100 !text-slate-600"}`}>{a.consent ? "Visible" : "Hidden"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
