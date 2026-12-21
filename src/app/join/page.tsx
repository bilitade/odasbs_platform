import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHead } from "@/components/chrome";
import { addMember } from "@/lib/db";
import { countries, isCountry } from "@/lib/countries";

export const metadata: Metadata = { title: "Join the network" };

async function register(fd: FormData) {
  "use server";
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const email = s("email");
  if (!s("name") || !/^\S+@\S+\.\S+$/.test(email) || !isCountry(s("country"))) redirect("/join?status=invalid");
  const r = await addMember({
    name: s("name"), email, batch: Number(s("batch")) || 0, school: s("school"),
    profession: s("profession"), city: s("city"), country: s("country"),
    mentor: fd.get("mentor") === "on", consent: fd.get("consent") === "on",
  });
  redirect(r.ok ? "/join?status=ok" : "/join?status=error");
}

const perks = [
  "Find classmates in the directory",
  "Appear on the world map, only if you choose to",
  "Volunteer: mentor, tutor, speak or lead a city chapter",
  "News, reunions and meetups",
];

export default async function Join({ searchParams }: PageProps<"/join">) {
  const { status } = await searchParams;
  const done = status === "ok";

  return (
    <>
      <PageHead eyebrow="Join" title="Join the ODASBS network" sub="Free for every graduate. Profiles are verified by the alumni committee." />
      <div className="wrap grid gap-12 py-10 md:py-16 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div>
          <h2 className="t-h3 text-odaa-900">What you get</h2>
          <ul className="mt-5 space-y-4">
            {perks.map((p) => (
              <li key={p} className="flex gap-3">
                <svg className="mt-1 h-5 w-5 shrink-0 text-odaa-600" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 10.5l4 4 8-9" />
                </svg>
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-muted">Your email is never shown publicly.</p>
        </div>

        {done ? (
          <div role="status" className="panel self-start p-8">
            <h2 className="t-h2 text-odaa-900">You are on the list.</h2>
            <p className="t-lead mt-3">We will verify your graduation and email you when your profile is live.</p>
          </div>
        ) : (
          <form action={register} className="panel grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
            {(status === "invalid" || status === "error") && (
              <p role="alert" className="rounded-md bg-red-50 p-3 text-sm font-semibold text-oro-red sm:col-span-2">
                {status === "invalid" ? "Please enter your name, a valid email address and choose your country." : "Something went wrong. Please try again."}
              </p>
            )}
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" name="name" required autoComplete="name" className="field" />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required autoComplete="email" className="field" />
            </div>
            <div>
              <label className="label" htmlFor="batch">Year you finished Grade 12</label>
              <input id="batch" name="batch" type="number" inputMode="numeric" min={1995} max={2030} placeholder="e.g. 2014" className="field" />
            </div>
            <div>
              <label className="label" htmlFor="school">Campus</label>
              <select id="school" name="school" className="field"><option>Adama</option><option>Bishoftu</option></select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="profession">What do you do?</label>
              <input id="profession" name="profession" placeholder="Profession or field of study" className="field" />
            </div>
            <div>
              <label className="label" htmlFor="city">City</label>
              <input id="city" name="city" autoComplete="address-level2" className="field" />
            </div>
            <div>
              <label className="label" htmlFor="country">Country</label>
              <select id="country" name="country" required autoComplete="country-name" defaultValue="" className="field">
                <option value="" disabled>Select your country</option>
                {countries.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <fieldset className="space-y-2 rounded-md bg-odaa-50 p-4 sm:col-span-2">
              <legend className="sr-only">Visibility and volunteering</legend>
              <label className="flex gap-3 text-sm">
                <input type="checkbox" name="consent" className="mt-0.5 h-5 w-5 shrink-0 accent-odaa-700" />
                <span>
                  <b>Show me in the directory and on the alumni map.</b>
                  <span className="block text-muted">Your name, profession, employer, city and class year become visible to other members. Your email stays private. You can withdraw at any time.</span>
                </span>
              </label>
              <label className="flex gap-3 pt-2 text-sm">
                <input type="checkbox" name="mentor" className="mt-0.5 h-5 w-5 shrink-0 accent-odaa-700" />
                <span><b>I would like to volunteer as a mentor.</b></span>
              </label>
            </fieldset>

            <button className="btn btn-primary sm:col-span-2">Register</button>
          </form>
        )}
      </div>
    </>
  );
}
