import { FIRST_YEAR } from "@/lib/form";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { SignOut } from "@/components/sign-out";
import { countries } from "@/lib/countries";
import { FIELDS, SCHOOLS } from "@/lib/form";
import { getPool } from "@/lib/pool";
import { requireViewer } from "@/lib/viewer";
import { submitApplication, updateProfile } from "./actions";

export const metadata: Metadata = { title: "My account" };
export const dynamic = "force-dynamic";

type App = { batch: number; school: string; country: string; city: string; profession: string; employer: string; field: string; note: string };
type Mine = { id: number; name: string; batch: number; school: string; profession: string; employer: string; city: string; country: string; field: string; bio: string; mentor: boolean; consent: boolean; contact_email: string; linkedin: string; facebook: string; telegram: string; phone: string };

const flash: Record<string, string> = {
  application: "Thanks. Your details were sent to the committee.",
  profile: "Your profile was updated.",
};

export default async function Account({ searchParams }: PageProps<"/account">) {
  const v = await requireViewer();
  const { saved, e } = await searchParams;
  const pool = getPool();
  const app = (await pool.query(`SELECT * FROM applications WHERE user_id = $1`, [v.id])).rows[0] as App | undefined;
  const mine = (await pool.query(`SELECT * FROM alumni WHERE user_id = $1`, [v.id])).rows[0] as Mine | undefined;

  const state = v.status === "approved" ? (mine ? "profile" : "linking") : v.status === "rejected" ? "rejected" : app ? "review" : "apply";
  const badge = { profile: "Approved", linking: "Approved", rejected: "Not approved", review: "Under review", apply: "Details needed" }[state];

  return (
    <>
      <PageHead eyebrow="My account" title={`Hello, ${v.name.split(" ")[0]}`} sub={v.email} />
      <div className="wrap max-w-3xl py-6 md:py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <span className="badge">{badge}</span>
          <div className="flex gap-2">
            {v.role === "admin" && <Link href="/admin" className="btn btn-primary btn-sm text-sm">Admin dashboard</Link>}
            <SignOut className="btn btn-secondary btn-sm text-sm" />
          </div>
        </div>

        {typeof saved === "string" && flash[saved] && <p role="status" className="mb-6 rounded-md bg-odaa-50 p-3 text-sm font-semibold text-odaa-800">{flash[saved]}</p>}
        {e && <p role="alert" className="mb-6 rounded-md bg-red-50 p-3 text-sm font-semibold text-accent">{e === "contact" ? "Check your contact details: use a valid email, a phone number with digits only, a linkedin.com and facebook.com link, and a Telegram @username or t.me link." : "Please check your details and try again."}</p>}

        {state === "review" && (
          <div className="panel mb-8 p-6">
            <h2 className="t-h3 text-odaa-900">Your application is with the committee</h2>
            <p className="mt-2 text-muted">We check each request against the school records. You will see your status here once it is reviewed. You can correct your details below in the meantime.</p>
          </div>
        )}
        {state === "rejected" && (
          <div className="panel mb-8 p-6">
            <h2 className="t-h3 text-odaa-900">We could not match your details</h2>
            <p className="mt-2 text-muted">Update your class year, campus or add a note below and resubmit, and the committee will look again.</p>
          </div>
        )}
        {state === "linking" && (
          <div className="panel p-6">
            <h2 className="t-h3 text-odaa-900">You are approved</h2>
            <p className="mt-2 text-muted">The committee is connecting your account to your alumni record. Check back soon.</p>
          </div>
        )}

        {(state === "apply" || state === "review" || state === "rejected") && <ApplicationForm app={app} />}
        {state === "profile" && mine && <ProfileForm p={mine} />}
      </div>
    </>
  );
}

function ApplicationForm({ app }: { app?: App }) {
  return (
    <form action={submitApplication} className="panel grid gap-4 p-4 sm:grid-cols-2 sm:p-5 sm:p-8">
      <div className="sm:col-span-2">
        <h2 className="t-h3 text-odaa-900">{app ? "Your details" : "Tell us about your time at ODASBS"}</h2>
        <p className="mt-1 text-sm text-muted">Only the committee sees this until you are approved.</p>
      </div>
      <div>
        <label className="label" htmlFor="batch">Year you finished Grade 12</label>
        <input id="batch" name="batch" type="number" inputMode="numeric" min={FIRST_YEAR} max={new Date().getFullYear() + 1} required defaultValue={app?.batch} placeholder="e.g. 2014" className="field" />
      </div>
      <div>
        <label className="label" htmlFor="school">Campus</label>
        <select id="school" name="school" required defaultValue={app?.school ?? ""} className="field">
          <option value="" disabled>Select</option>
          {SCHOOLS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="country">Country you live in</label>
        <select id="country" name="country" required defaultValue={app?.country ?? ""} autoComplete="country-name" className="field">
          <option value="" disabled>Select your country</option>
          {countries.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="city">City</label>
        <input id="city" name="city" defaultValue={app?.city} autoComplete="address-level2" className="field" />
      </div>
      <div>
        <label className="label" htmlFor="profession">What do you do?</label>
        <input id="profession" name="profession" defaultValue={app?.profession} placeholder="Profession or field of study" className="field" />
      </div>
      <div>
        <label className="label" htmlFor="employer">Employer or university</label>
        <input id="employer" name="employer" defaultValue={app?.employer} className="field" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="field">Field</label>
        <select id="field" name="field" defaultValue={app?.field ?? "Other"} className="field">
          {FIELDS.map((f) => <option key={f}>{f}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="note">Anything that helps us recognise you (optional)</label>
        <textarea id="note" name="note" rows={3} maxLength={1000} defaultValue={app?.note} placeholder="Classmates, teachers, house name…" className="field !py-2.5" />
      </div>
      <button className="btn btn-primary sm:col-span-2">{app ? "Update details" : "Send to the committee"}</button>
    </form>
  );
}

function ProfileForm({ p }: { p: Mine }) {
  return (
    <>
      <div className="panel mb-8 flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="t-h3 text-odaa-900">{p.name}</p>
          <p className="text-sm text-muted">Class of {p.batch} · {p.school} campus</p>
        </div>
        {p.consent ? (
          <Link href={`/directory/${p.id}`} className="link-u text-sm">View my public profile</Link>
        ) : (
          <span className="text-sm text-muted">Hidden from the directory and map</span>
        )}
      </div>
      <form action={updateProfile} className="panel grid gap-4 p-4 sm:grid-cols-2 sm:p-5 sm:p-8">
        <h2 className="t-h3 text-odaa-900 sm:col-span-2">My profile</h2>
        <div>
          <label className="label" htmlFor="profession">Profession</label>
          <input id="profession" name="profession" required defaultValue={p.profession} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="employer">Employer or university</label>
          <input id="employer" name="employer" defaultValue={p.employer} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="city">City</label>
          <input id="city" name="city" defaultValue={p.city} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="country">Country</label>
          <select id="country" name="country" required defaultValue={p.country} className="field">
            {countries.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="field">Field</label>
          <select id="field" name="field" defaultValue={p.field} className="field">
            {[...new Set([...FIELDS, p.field])].map((f) => <option key={f}>{f}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="bio">Short bio</label>
          <textarea id="bio" name="bio" rows={4} maxLength={600} defaultValue={p.bio} className="field !py-2.5" />
        </div>
        <fieldset className="grid gap-5 sm:col-span-2 sm:grid-cols-2">
          <legend className="label !mb-1 sm:col-span-2">Contact details <span className="font-normal text-muted">(optional)</span></legend>
          <p className="-mt-2 text-sm text-muted sm:col-span-2">Shown only to signed-in, approved ODASBS members, never to the public. Share only what you are comfortable with.</p>
          <div>
            <label className="label" htmlFor="contact_email">Contact email</label>
            <input id="contact_email" name="contact_email" type="email" defaultValue={p.contact_email} autoComplete="email" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone or WhatsApp</label>
            <input id="phone" name="phone" type="tel" defaultValue={p.phone} placeholder="+251 …" autoComplete="tel" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="linkedin">LinkedIn</label>
            <input id="linkedin" name="linkedin" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={300} defaultValue={p.linkedin} placeholder="linkedin.com/in/…" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="facebook">Facebook</label>
            <input id="facebook" name="facebook" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={300} defaultValue={p.facebook} placeholder="facebook.com/…" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="telegram">Telegram</label>
            <input id="telegram" name="telegram" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={300} defaultValue={p.telegram} placeholder="@username or t.me/…" className="field" />
          </div>
        </fieldset>
        <fieldset className="space-y-2 rounded-md bg-odaa-50 p-4 sm:col-span-2">
          <legend className="sr-only">Visibility and volunteering</legend>
          <label className="flex gap-3 text-sm">
            <input type="checkbox" name="consent" defaultChecked={p.consent} className="mt-0.5 h-5 w-5 shrink-0 accent-odaa-700" />
            <span>
              <b>Show me in the directory and on the alumni map.</b>
              <span className="block text-muted">Your name, profession, employer, city and class year become visible to visitors. Your email stays private.</span>
            </span>
          </label>
          <label className="flex gap-3 pt-2 text-sm">
            <input type="checkbox" name="mentor" defaultChecked={p.mentor} className="mt-0.5 h-5 w-5 shrink-0 accent-odaa-700" />
            <span><b>I would like to volunteer as a mentor.</b></span>
          </label>
        </fieldset>
        <button className="btn btn-primary sm:col-span-2">Save changes</button>
      </form>
    </>
  );
}
