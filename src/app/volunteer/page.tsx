import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { Avatar } from "@/components/avatar";
import { getAlumni } from "@/lib/db";

export const metadata: Metadata = { title: "Volunteer" };
export const dynamic = "force-dynamic";

const ways = [
  ["Mentor a student", "Monthly video calls with a Grade 11 or 12 student about university and career choices.", "1 hour a month", "Remote"],
  ["Back to School Day", "Spend a day at the Bishoftu campus running application workshops and career talks.", "1 day, once a year", "In person or remote"],
  ["Give a career talk", "Tell students what your field is really like. 30 minutes plus questions.", "30 minutes", "Remote"],
  ["Tutor online", "Weekly revision sessions in maths, physics, chemistry or English.", "2 hours a week", "Remote"],
  ["Lead a city chapter", "Organise meetups and welcome new alumni where you live.", "A few hours a month", "Your city"],
  ["Be a class representative", "Keep your graduating year connected and share news.", "1 hour a month", "Remote"],
];

export default async function Volunteer() {
  const mentors = await getAlumni({ mentor: true });
  return (
    <>
      <PageHead eyebrow="Volunteer" title="Give your time, change a path" sub="Every graduate once had someone show them the way. Choose how you want to be that person." />
      <div className="wrap py-5 md:py-8">
        <ul className="divide-y divide-line border-y border-line">
          {ways.map(([t, d, time, where]) => (
            <li key={t} className="grid gap-2 py-4 md:grid-cols-[1fr_auto] md:items-center md:gap-8">
              <div>
                <h2 className="t-h3 text-odaa-900">{t}</h2>
                <p className="mt-0.5 max-w-2xl text-sm text-muted">{d}</p>
                <p className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className="badge">{time}</span>
                  <span className="badge">{where}</span>
                </p>
              </div>
              <Link href="/join" className="btn btn-secondary !min-h-[34px] justify-self-start">I can help</Link>
            </li>
          ))}
        </ul>

        {mentors.length > 0 && (<>
        <h2 className="t-h2 mt-10 text-odaa-900">Our mentors ({mentors.length})</h2>
        <p className="mt-1 text-sm text-muted">Graduates who have already said yes.</p>
        <ul className="mt-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((m) => (
            <li key={m.id}>
              <Link href={`/directory/${m.id}`} className="group flex items-center gap-3 border-b border-line py-2.5">
                <Avatar name={m.name} size={36} />
                <span className="min-w-0">
                  <span className="block truncate font-bold text-odaa-900 group-hover:text-odaa-600">{m.name}</span>
                  <span className="block truncate text-xs text-muted">{m.field} · {m.country}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        </>)}
      </div>
    </>
  );
}
