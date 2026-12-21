import Link from "next/link";
import { Empty, Flash, ListHead } from "@/components/admin-ui";
import { getPool } from "@/lib/pool";

export const metadata = { title: "Events" };

export default async function EventsAdmin({ searchParams }: PageProps<"/admin/events">) {
  const { msg } = await searchParams;
  const rows = (await getPool().query(`SELECT id, title, kind, location, to_char(date,'DD Mon YYYY') AS d FROM events ORDER BY events.date DESC`)).rows;
  return (
    <>
      <ListHead title="Events" sub="Reunions, meetups and volunteering days." href="/admin/events/new" cta="Add an event" />
      <Flash msg={msg} />
      {rows.length === 0 ? <Empty>No events yet.</Empty> : (
        <ul className="panel divide-y divide-line">
          {rows.map((n) => (
            <li key={n.id}>
              <Link href={`/admin/events/${n.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 hover:bg-odaa-50">
                <span><span className="block font-bold text-odaa-900">{n.title}</span><span className="text-sm text-muted">{n.location}</span></span>
                <span className="flex items-center gap-3 text-sm text-muted"><span className="badge">{n.kind}</span>{n.d}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
