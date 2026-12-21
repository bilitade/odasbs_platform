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
      <div className="wrap py-5 md:py-8">
        <ul className="divide-y divide-line border-y border-line">
          {events.map((e) => (
            <li key={e.id} className="grid grid-cols-[3.5rem_1fr] gap-x-4 gap-y-2 py-4 md:grid-cols-[5.5rem_1fr_auto] md:items-start md:gap-x-8">
              <div>
                <p className="text-2xl font-extrabold leading-none tracking-tight text-odaa-800">
                  {d(e.date).toLocaleDateString("en", { day: "numeric", timeZone: "UTC" })}
                </p>
                <p className="mt-1 text-[0.6875rem] font-bold uppercase leading-tight tracking-wider text-oro-red">
                  {d(e.date).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" })}
                </p>
              </div>
              <div>
                <span className="badge">{e.kind}</span>
                <h2 className="t-h3 mt-1.5 text-odaa-900">{e.title}</h2>
                <p className="mt-0.5 text-[0.8125rem] font-semibold text-muted">{e.location}</p>
                <p className="mt-1.5 max-w-2xl text-sm text-muted">{e.blurb}</p>
              </div>
              <button className="btn btn-secondary !min-h-[34px] col-start-2 justify-self-start md:col-start-auto md:mt-0.5">RSVP</button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
