import Link from "next/link";
import { getPool } from "@/lib/pool";

export default async function Overview() {
  const q = async (t: string) => Number((await getPool().query(`SELECT count(*) FROM ${t}`)).rows[0].count);
  const [pending, members, alumni, visible, news, events, jobs] = await Promise.all([
    q(`"user" WHERE status = 'pending' AND role <> 'admin'`),
    q(`"user" WHERE status = 'approved'`),
    q("alumni"),
    q("alumni WHERE consent = true"),
    q("news"), q("events"), q("jobs"),
  ]);
  const stats = [
    { n: pending, l: "Waiting for approval", href: "/admin/members?status=pending", hot: pending > 0 },
    { n: members, l: "Approved members", href: "/admin/members?status=approved" },
    { n: alumni, l: "Alumni records", href: "/admin/directory" },
    { n: visible, l: "Visible in directory", href: "/admin/directory" },
    { n: news, l: "News articles", href: "/admin/news" },
    { n: events, l: "Events", href: "/admin/events" },
    { n: jobs, l: "Opportunities", href: "/admin/opportunities" },
  ];
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <li key={s.l}>
            <Link href={s.href} className={`panel block p-5 transition-colors hover:border-odaa-600 ${s.hot ? "!border-oro-gold bg-amber-50/50" : ""}`}>
              <span className="block text-3xl font-extrabold tracking-tight text-odaa-900">{s.n}</span>
              <span className="mt-1 block text-sm text-muted">{s.l}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        <Link href="/admin/news/new" className="btn btn-secondary">Write an article</Link>
        <Link href="/admin/events/new" className="btn btn-secondary">Add an event</Link>
        <Link href="/admin/directory/new" className="btn btn-secondary">Add an alumnus</Link>
      </div>
    </>
  );
}
