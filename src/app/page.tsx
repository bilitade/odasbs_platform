import Link from "next/link";
import { getAlumni, getEvents, getNews } from "@/lib/db";
import { MapTeaser } from "@/components/map-teaser";

export const dynamic = "force-dynamic";

const reasons = [
  ["Reconnect", "Find the people you shared four years of dorm life, exams and football with, wherever they are now."],
  ["Volunteer", "Mentor a Grade 12 student or speak on Back to School Day. Someone once did it for you."],
  ["Open doors", "Share roles and ask for introductions. A network works when it is used."],
  ["Stay in the loop", "Reunions, news and stories from the school and from classmates."],
];

const steps = [
  ["Register", "Tell us your name, class and where you are today."],
  ["Choose your visibility", "Opt in to the directory and the map. Stay private if you prefer."],
  ["Connect", "Meet classmates, volunteer and join events."],
];

const day = (d: string | Date) => new Date(d).toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" });

export default async function Home() {
  const [alumni, events, news] = await Promise.all([getAlumni(), getEvents(), getNews()]);
  const countries = new Set(alumni.map((a) => a.country)).size;
  const tally = new Map<string, number>();
  for (const a of alumni) tally.set(a.city, (tally.get(a.city) ?? 0) + 1);
  const cities = [...tally].map(([city, n]) => ({ city, n }));

  return (
    <>
      {/* Hero */}
      <section className="wrap pb-16 pt-16 md:pb-24 md:pt-28">
        <p className="t-eyebrow">ODA Special Boarding School · Grades 9–12</p>
        <h1 className="t-display mt-6 max-w-[14ch] text-odaa-900">Once ODASBS, always ODASBS.</h1>
        <p className="t-lead mt-8 max-w-xl">
          1,500 graduates in {countries} countries, held together by the same four years. Join the network and find your class again.
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <Link href="/join" className="btn btn-primary">Join the network</Link>
          <Link href="/map" className="link-u self-start sm:self-auto">Explore the alumni map</Link>
        </div>
      </section>

      {/* Map */}
      <section className="bg-odaa-50">
        <div className="wrap section">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <h2 className="t-h2 max-w-xl text-odaa-900">From Adama and Bishoftu to every continent.</h2>
            <p className="text-sm text-muted">{alumni.length} alumni on the map · {countries} countries</p>
          </div>
          <div className="mt-10">
            <MapTeaser cities={cities} />
          </div>
          <p className="mt-3 text-xs text-muted">Only alumni who have opted in are shown.</p>
        </div>
      </section>

      {/* Why join */}
      <section className="wrap section">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div>
            <p className="t-eyebrow">Membership</p>
            <h2 className="t-h2 mt-4 text-odaa-900">Why join</h2>
            <p className="t-lead mt-4 max-w-sm">Free for every ODASBS graduate. Always.</p>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {reasons.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-1 py-6 sm:grid-cols-[3rem_10rem_1fr]">
                <span className="pt-1 text-sm font-bold text-oro-red">0{i + 1}</span>
                <h3 className="t-h3 text-odaa-900">{t}</h3>
                <p className="col-start-2 text-muted sm:col-start-3">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* News + events */}
      <section className="border-t border-line">
        <div className="wrap section grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <div className="flex items-end justify-between gap-4">
              <h2 className="t-h2 text-odaa-900">Latest news</h2>
              <Link href="/news" className="link-u text-sm">All news</Link>
            </div>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {news.slice(0, 3).map((n) => (
                <li key={n.id}>
                  <Link href={`/news/${n.slug}`} className="group block py-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-oro-red">{n.category} · {day(n.date)}</p>
                    <p className="mt-1.5 font-bold text-odaa-900 group-hover:text-odaa-600">{n.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="flex items-end justify-between gap-4">
              <h2 className="t-h2 text-odaa-900">Coming up</h2>
              <Link href="/events" className="link-u text-sm">All events</Link>
            </div>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {events.slice(0, 3).map((e) => (
                <li key={e.id} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-4 py-5">
                  <span className="text-sm font-bold text-oro-red">{day(e.date)}</span>
                  <span>
                    <span className="block font-bold text-odaa-900">{e.title}</span>
                    <span className="block text-sm text-muted">{e.location}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-odaa-900 text-white">
        <div className="wrap section">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
            <div>
              <h2 className="t-h1 max-w-md">Your class is waiting.</h2>
              <p className="mt-5 max-w-md text-lg text-white/70">Registration takes two minutes.</p>
              <Link href="/join" className="btn btn-gold mt-9">Join the network</Link>
            </div>
            <ol className="space-y-7">
              {steps.map(([t, d], i) => (
                <li key={t} className="flex gap-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-sm font-bold text-oro-gold">{i + 1}</span>
                  <div>
                    <h3 className="font-bold">{t}</h3>
                    <p className="mt-1 text-sm text-white/65">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
