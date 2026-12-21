import Link from "next/link";
import { ConfirmForm } from "@/components/confirm-form";
import { Flash } from "@/components/admin-ui";
import { loadSamples, removeSampleContent } from "./actions";
import { getPool } from "@/lib/pool";

type Row = { k: string; n: number };
function Bars({ title, rows, href }: { title: string; rows: Row[]; href: (k: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className="panel p-4">
      <h3 className="mb-3 text-sm font-bold text-odaa-900">{title}</h3>
      {rows.length === 0 ? <p className="text-sm text-muted">No data yet.</p> : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.k}>
              <Link href={href(r.k)} className="group block">
                <span className="flex justify-between text-sm"><span className="truncate group-hover:text-odaa-600">{r.k}</span><b className="tabular-nums">{r.n}</b></span>
                <span className="mt-1 block h-1.5 rounded-full bg-odaa-100"><span className="block h-full rounded-full bg-odaa-600" style={{ width: `${(r.n / max) * 100}%` }} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function Overview({ searchParams }: PageProps<"/admin">) {
  const { msg } = await searchParams;
  const sampleCount = Number((await getPool().query(`SELECT (SELECT count(*) FROM alumni WHERE demo AND user_id IS NULL) + (SELECT count(*) FROM events WHERE demo) + (SELECT count(*) FROM jobs WHERE demo) + (SELECT count(*) FROM news WHERE demo) AS n`)).rows[0].n);
  const grp = async (col: string, n: number, order = "n DESC, k") =>
    (await getPool().query(`SELECT ${col}::text AS k, count(*)::int AS n FROM alumni WHERE ${col}::text <> '' GROUP BY 1 ORDER BY ${order} LIMIT ${n}`)).rows as Row[];
  const [countries, fields, classes] = await Promise.all([grp("country", 8), grp("field", 8), grp("batch", 8, "k DESC")]);
  const recent = (await getPool().query(`SELECT id, name, email, status FROM "user" ORDER BY "createdAt" DESC LIMIT 6`)).rows as { id: string; name: string; email: string; status: string }[];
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
      <Flash msg={msg} />
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
        {stats.map((s) => (
          <li key={s.l}>
            <Link href={s.href} className={`panel block p-3.5 transition-colors hover:border-odaa-600 ${s.hot ? "!border-oro-gold bg-amber-50/50" : ""}`}>
              <span className="block text-2xl font-extrabold tracking-tight text-odaa-900">{s.n}</span>
              <span className="mt-0.5 block text-[0.8125rem] text-muted">{s.l}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <Bars title="Where alumni live" rows={countries} href={(k) => `/admin/directory?country=${encodeURIComponent(k)}`} />
        <Bars title="What they do" rows={fields} href={(k) => `/admin/directory?field=${encodeURIComponent(k)}`} />
        <Bars title="Classes" rows={classes} href={(k) => `/admin/directory?from=${k}&to=${k}`} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="panel p-4">
          <div className="mb-3 flex items-center justify-between"><h3 className="font-bold text-odaa-900">Latest sign-ups</h3><Link href="/admin/members?status=all" className="text-sm font-bold text-odaa-800 underline underline-offset-4">All members</Link></div>
          {recent.length === 0 ? <p className="text-sm text-muted">No sign-ups yet.</p> : (
            <ul className="divide-y divide-line">
              {recent.map((r) => (
                <li key={r.id}><Link href={`/admin/members/${r.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-odaa-600">
                  <span className="min-w-0"><b className="block truncate text-odaa-900">{r.name}</b><span className="block truncate text-xs text-muted">{r.email}</span></span>
                  <span className="badge shrink-0 capitalize">{r.status}</span>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel p-4">
          <h3 className="mb-3 font-bold text-odaa-900">Quick actions</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/admin/news/new" className="btn btn-secondary">Write an article</Link>
            <Link href="/admin/events/new" className="btn btn-secondary">Add an event</Link>
            <Link href="/admin/opportunities/new" className="btn btn-secondary">Add an opportunity</Link>
            <Link href="/admin/directory/new" className="btn btn-secondary">Add an alumnus</Link>
          </div>
          <h3 className="mb-3 mt-6 font-bold text-odaa-900">Download data (CSV)</h3>
          <div className="flex flex-wrap gap-2">
            {["alumni", "members", "news", "events", "opportunities"].map((k) => (
              <a key={k} href={`/admin/export/${k}${k === "members" ? "?status=all" : ""}`} download className="rounded-full border border-line px-3.5 py-1.5 text-sm font-bold capitalize hover:border-odaa-600">{k === "alumni" ? "Directory" : k}</a>
            ))}
          </div>
        </section>
      </div>
      <section className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm text-muted">
        <p className="max-w-xl">
          {sampleCount > 0
            ? `${sampleCount} sample items (alumni, events, articles, opportunities) are on the site as placeholders.`
            : "No sample content on the site right now."}
        </p>
        <div className="flex flex-wrap gap-4">
          <form action={loadSamples}><button className="font-bold text-odaa-800 underline underline-offset-4">Load sample content</button></form>
          {sampleCount > 0 && (
            <ConfirmForm action={removeSampleContent} message={`Remove all ${sampleCount} sample items? Anything you added yourself and every linked alumni record is kept. This cannot be undone.`}>
              <button className="font-bold text-oro-red underline underline-offset-4">Remove sample content</button>
            </ConfirmForm>
          )}
        </div>
      </section>
    </>
  );
}
