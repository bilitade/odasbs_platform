import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAlumnus } from "@/lib/db";
import { Avatar } from "@/components/avatar";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/directory/[id]">): Promise<Metadata> {
  const { id } = await params;
  const a = /^\d+$/.test(id) ? await getAlumnus(Number(id)) : null;
  return { title: a?.name ?? "Profile" };
}

export default async function Profile({ params }: PageProps<"/directory/[id]">) {
  const { id } = await params;
  const a = /^\d+$/.test(id) ? await getAlumnus(Number(id)) : null;
  if (!a) notFound();

  const facts: [string, string][] = [
    ["Class of", String(a.batch)],
    ["Campus", `ODASBS ${a.school}`],
    ["Field", a.field],
    ["Based in", `${a.city}, ${a.country}`],
    ["Employer", a.employer],
  ];

  return (
    <div className="wrap max-w-3xl py-10 md:py-16">
      <Link href="/directory" className="link-u text-sm">Back to directory</Link>
      <header className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
        <Avatar name={a.name} size={104} />
        <div>
          <h1 className="t-h1 text-odaa-900">{a.name}</h1>
          <p className="t-lead mt-2">{a.profession}, {a.employer}</p>
          {a.mentor && <span className="badge mt-4">Available as mentor</span>}
        </div>
      </header>

      <section className="mt-10">
        <h2 className="t-eyebrow">About</h2>
        <p className="mt-3 text-lg leading-relaxed">{a.bio}</p>
      </section>

      <dl className="mt-10 divide-y divide-line border-y border-line">
        {facts.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6 py-4">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="text-right text-sm font-bold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <button className="btn btn-primary">Send message</button>
        {a.mentor && <button className="btn btn-secondary">Request mentorship</button>}
      </div>
    </div>
  );
}
