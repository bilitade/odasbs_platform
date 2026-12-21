import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { Avatar } from "@/components/avatar";
import { getAlumni } from "@/lib/db";

export const metadata: Metadata = { title: "Mentorship" };
export const dynamic = "force-dynamic";

const steps = [
  ["Tell us your goal", "University applications, a career switch or a scholarship."],
  ["Get matched", "We pair you with a graduate in your field or country."],
  ["Meet monthly", "Short video calls, with progress tracked on the platform."],
];

export default async function Mentorship() {
  const mentors = await getAlumni({ mentor: true });
  return (
    <>
      <PageHead eyebrow="Mentorship" title="Be the person who showed you the way" sub="Every graduate once had someone point the way. Mentor a current student or a younger alumnus." />
      <div className="wrap py-10 md:py-16">
        <ol className="grid gap-px overflow-hidden rounded-[10px] border border-line bg-line md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <li key={t} className="bg-white p-6 md:p-8">
              <span className="text-sm font-bold text-oro-red">0{i + 1}</span>
              <h2 className="t-h3 mt-3 text-odaa-900">{t}</h2>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 flex items-end justify-between gap-4">
          <h2 className="t-h2 text-odaa-900">Mentors ({mentors.length})</h2>
          <Link href="/join" className="btn btn-primary">Become a mentor</Link>
        </div>
        <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((m) => (
            <li key={m.id}>
              <Link href={`/directory/${m.id}`} className="group flex items-center gap-4 border-b border-line py-4">
                <Avatar name={m.name} size={44} />
                <span className="min-w-0">
                  <span className="block truncate font-bold text-odaa-900 group-hover:text-odaa-600">{m.name}</span>
                  <span className="block truncate text-sm text-muted">{m.field} · {m.country}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
