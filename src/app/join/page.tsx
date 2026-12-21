import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Join the network" };

const steps = [
  { n: "1", t: "Create an account", d: "Use your Google account or an email and password. It takes a minute." },
  { n: "2", t: "Tell us about your time at ODASBS", d: "Your class year, campus and where you are now, so the committee can recognise you." },
  { n: "3", t: "The committee approves you", d: "Every member is checked against the school's graduate records before joining." },
  { n: "4", t: "You choose your visibility", d: "Appear in the directory and on the map only if you want to, and change your mind any time." },
];

export default async function Join() {
  const v = await getViewer();
  return (
    <>
      <PageHead eyebrow="Join" title="Join the ODASBS network" sub="Free for every graduate. Every profile is verified by the alumni committee." />
      <div className="wrap grid gap-12 py-12 md:py-16 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <ol className="space-y-8">
          {steps.map((s) => (
            <li key={s.n} className="flex gap-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-odaa-800 text-sm font-bold text-white">{s.n}</span>
              <div>
                <h2 className="t-h3 text-odaa-900">{s.t}</h2>
                <p className="mt-1 text-muted">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
        <aside className="panel self-start p-6 sm:p-8">
          <h2 className="t-h3 text-odaa-900">{v ? "You already have an account" : "Ready when you are"}</h2>
          <p className="mt-2 text-sm text-muted">
            Your email is never shown publicly. Only name, profession, employer, city and class year can be shared, and only with your consent.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {v ? (
              <Link href="/account" className="btn btn-primary">Go to my account</Link>
            ) : (
              <>
                <Link href="/sign-up" className="btn btn-primary">Create an account</Link>
                <Link href="/sign-in" className="btn btn-secondary">I already have one</Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
