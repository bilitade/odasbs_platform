import type { Metadata } from "next";
import { getEvents } from "@/lib/db";
import { PageHead } from "@/components/chrome";

export const metadata: Metadata = { title: "Events" };
export const dynamic = "force-dynamic";

export default async function Events() {
  const events = await getEvents();
  const d = (s: string | Date) => new Date(s);
  return (
    <>
      <PageHead eyebrow="Events" title="Gather, in person and online" sub="Reunions, career nights and meetups for ODASBS graduates." />
      <div className="wrap py-10 md:py-16">
        <ul className="divide-y divide-line border-y border-line">
          {events.map((e) => (
            <li key={e.id} className="grid gap-4 py-8 md:grid-cols-[8rem_1fr_auto] md:items-start md:gap-10">
              <div>
                <p className="text-3xl font-extrabold tracking-tight text-odaa-800">
                  {d(e.date).toLocaleDateString("en", { day: "numeric", timeZone: "UTC" })}
                </p>
                <p className="text-sm font-bold uppercase tracking-wider text-oro-red">
                  {d(e.date).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" })}
                </p>
              </div>
              <div>
                <span className="badge">{e.kind}</span>
                <h2 className="t-h3 mt-3 text-odaa-900">{e.title}</h2>
                <p className="mt-1 text-sm font-semibold text-muted">{e.location}</p>
                <p className="mt-3 max-w-2xl text-muted">{e.blurb}</p>
              </div>
              <button className="btn btn-secondary md:mt-1">RSVP</button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
