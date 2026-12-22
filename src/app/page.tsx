import Image from "next/image";
import Link from "next/link";
import { getAlumni, getEvents, getNews } from "@/lib/db";
import { NetworkMap } from "@/components/network-map";
import { LuUsers, LuHeartHandshake, LuDoorOpen, LuNewspaper } from "react-icons/lu";

export const dynamic = "force-dynamic";

const reasonIcons = [LuUsers, LuHeartHandshake, LuDoorOpen, LuNewspaper];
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
  const people = alumni.map((a) => ({ id: a.id, name: a.name, profession: a.profession, city: a.city, country: a.country }));

  return (
    <>
      {/* Hero: same container as every other section; photo is a framed image, not a backdrop */}
      <section className="wrap grid items-center gap-10 pb-10 pt-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:pb-14 lg:pt-10">
        <div>
          <h1 className="text-[clamp(1.9rem,1.2rem+2.6vw,2.75rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-odaa-900">Same dorms.<br />Different continents.</h1>
          <p className="t-lead mt-6 max-w-lg">
            About 1,500 graduates, now in {countries >= 2 ? `${countries} countries` : "every corner of the world"}. Find your classmates, stay close to the school, and give back.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/join" className="btn btn-primary">Join the network</Link>
            <Link href="/directory" className="btn btn-secondary">Browse the directory</Link>
          </div>
          <dl className="mt-6 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
            {[
              [alumni.length.toLocaleString(), "Alumni members"],
              [String(countries), "Countries"],
              ["2", "Campuses"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="text-2xl font-extrabold tracking-tight text-odaa-900 md:text-3xl">{n}</dd>
                <dd className="text-xs text-muted md:text-sm">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-xl pb-4 pr-4 lg:max-w-none">
          {/* Offset block + accent sit behind the photo to give it depth */}
          <div aria-hidden className="absolute bottom-0 right-0 h-[88%] w-[88%] rounded-br-[5rem] rounded-tl-[2.5rem] bg-odaa-100" />
          <figure className="relative aspect-[16/11] overflow-hidden rounded-[0.75rem] rounded-br-[0.75rem] rounded-tl-[5rem] rounded-tr-[0.75rem] bg-odaa-50 shadow-[0_24px_48px_-24px_rgba(7,46,32,0.45)] lg:aspect-[5/5.2] lg:rounded-tl-[7rem] lg:rounded-br-[7rem]">
            <Image
              src="/images/hero.jpg"
              alt="ODASBS students in their green uniforms lining the path to welcome two classmates carrying flowers"
              fill
              priority
              unoptimized
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-[50%_35%]"
            />
          </figure>
        </div>
      </section>

      {/* Map */}
      <section className="border-t border-line">
        <div className="wrap section">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <h2 className="t-h2 max-w-xl text-odaa-900">From Adama and Bishoftu to every continent.</h2>
            <p className="text-sm text-muted">{alumni.length} alumni · {countries} countries</p>
          </div>
          <div className="mt-6">
            <NetworkMap people={people} />
          </div>
        </div>
      </section>

      {/* Why join */}
      <section className="wrap section">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="t-h2 text-odaa-900">Why join</h2>
            <p className="t-lead mt-3 max-w-sm">Free for every ODASBS graduate. Always.</p>
            <Link href="/join" className="btn btn-primary mt-5">Join the network</Link>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {reasons.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.25rem_1fr] gap-x-4 gap-y-1 py-4 sm:grid-cols-[2.25rem_9rem_1fr]">
                {(() => { const Icon = reasonIcons[i]; return <span className="flex h-9 w-9 items-center justify-center rounded-full bg-odaa-100 text-odaa-700"><Icon size={18} aria-hidden /></span>; })()}
                <h3 className="t-h3 self-center text-odaa-900">{t}</h3>
                <p className="col-start-2 text-sm text-muted sm:col-start-3 sm:self-center">{d}</p>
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
                    <p className="text-xs font-bold uppercase tracking-wider text-accent">{n.category} · {day(n.date)}</p>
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
                  <span className="text-sm font-bold text-accent">{day(e.date)}</span>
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
      <section className="bg-deep text-white">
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
