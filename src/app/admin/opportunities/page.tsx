import Link from "next/link";
import { Empty, Flash, ListHead } from "@/components/admin-ui";
import { getPool } from "@/lib/pool";

export const metadata = { title: "Opportunities" };

export default async function JobsAdmin({ searchParams }: PageProps<"/admin/opportunities">) {
  const { msg } = await searchParams;
  const rows = (await getPool().query(`SELECT id, title, company, location, type, to_char(deadline,'DD Mon YYYY') AS d FROM jobs ORDER BY id DESC`)).rows;
  return (
    <>
      <ListHead title="Opportunities" sub="Jobs, scholarships, internships and programmes shared with alumni." href="/admin/opportunities/new" cta="Add an opportunity" />
      <Flash msg={msg} />
      {rows.length === 0 ? <Empty>Nothing posted yet.</Empty> : (
        <ul className="panel divide-y divide-line">
          {rows.map((j) => (
            <li key={j.id}>
              <Link href={`/admin/opportunities/${j.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 hover:bg-odaa-50">
                <span><span className="block font-bold text-odaa-900">{j.title}</span><span className="text-sm text-muted">{j.company} · {j.location}</span></span>
                <span className="flex items-center gap-3 text-sm text-muted">{j.d && <span>Deadline {j.d}</span>}<span className="badge">{j.type}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
