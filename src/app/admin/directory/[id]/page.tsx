import { FIRST_YEAR } from "@/lib/form";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmForm } from "@/components/confirm-form";
import { FormError } from "@/components/admin-ui";
import { countries } from "@/lib/countries";
import { FIELDS, SCHOOLS } from "@/lib/form";
import { getPool } from "@/lib/pool";
import { deleteAlumnus, saveAlumnus } from "../../actions";

export const metadata = { title: "Alumni record" };

type A = { id: number; name: string; batch: number; school: string; profession: string; employer: string; city: string; country: string; field: string; bio: string; mentor: boolean; consent: boolean; user_id: string | null; contact_email: string; linkedin: string; facebook: string; telegram: string; phone: string };

export default async function Edit({ params, searchParams }: PageProps<"/admin/directory/[id]">) {
  const { id } = await params;
  const { e } = await searchParams;
  const isNew = id === "new";
  const a = isNew ? undefined : ((await getPool().query(`SELECT * FROM alumni WHERE id = $1`, [Number(id) || 0])).rows[0] as A | undefined);
  if (!isNew && !a) notFound();
  const users = (await getPool().query(
    `SELECT u.id, u.name, u.email FROM "user" u
     WHERE NOT EXISTS (SELECT 1 FROM alumni x WHERE x.user_id = u.id) OR u.id = $1 ORDER BY u.name`, [a?.user_id ?? ""])).rows as { id: string; name: string; email: string }[];

  return (
    <>
      <Link href="/admin/directory" className="mb-6 inline-block text-sm font-bold text-odaa-800 underline underline-offset-4">← Back to directory</Link>
      <FormError show={e === "1"}>Please fill in the name, class year, campus, country and profession.</FormError>
      <FormError show={e === "contact"}>Check the contact details: a valid email, a phone number, linkedin.com and facebook.com links, and a Telegram @username or t.me link.</FormError>
      <FormError show={e === "linked"}>That account is already linked to another record.</FormError>
      <form action={saveAlumnus} className="panel grid gap-4 p-4 sm:grid-cols-2 sm:p-5 sm:p-8">
        <input type="hidden" name="id" value={a?.id ?? 0} />
        <h2 className="t-h3 text-odaa-900 sm:col-span-2">{a ? a.name : "New alumnus"}</h2>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" name="name" required defaultValue={a?.name} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="batch">Year finished Grade 12</label>
          <input id="batch" name="batch" type="number" required min={FIRST_YEAR} max={new Date().getFullYear() + 1} defaultValue={a?.batch} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="school">Campus</label>
          <select id="school" name="school" required defaultValue={a?.school ?? ""} className="field">
            <option value="" disabled>Select</option>{SCHOOLS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="profession">Profession</label>
          <input id="profession" name="profession" required defaultValue={a?.profession} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="employer">Employer or university</label>
          <input id="employer" name="employer" defaultValue={a?.employer} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="city">City</label>
          <input id="city" name="city" defaultValue={a?.city} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="country">Country</label>
          <select id="country" name="country" required defaultValue={a?.country ?? ""} className="field">
            <option value="" disabled>Select</option>{countries.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="field">Field</label>
          <select id="field" name="field" defaultValue={a?.field ?? "Other"} className="field">
            {[...new Set([...FIELDS, a?.field ?? "Other"])].map((f) => <option key={f}>{f}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="bio">Bio</label>
          <textarea id="bio" name="bio" rows={3} maxLength={600} defaultValue={a?.bio} className="field !py-2.5" />
        </div>
        <div>
          <label className="label" htmlFor="contact_email">Contact email</label>
          <input id="contact_email" name="contact_email" type="email" defaultValue={a?.contact_email} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone or WhatsApp</label>
          <input id="phone" name="phone" type="tel" defaultValue={a?.phone} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="linkedin">LinkedIn</label>
          <input id="linkedin" name="linkedin" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={300} defaultValue={a?.linkedin} placeholder="linkedin.com/in/…" className="field" />
        </div>
        <div>
          <label className="label" htmlFor="facebook">Facebook</label>
          <input id="facebook" name="facebook" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={300} defaultValue={a?.facebook} placeholder="facebook.com/…" className="field" />
        </div>
        <div>
          <label className="label" htmlFor="telegram">Telegram</label>
          <input id="telegram" name="telegram" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={300} defaultValue={a?.telegram} placeholder="@username or t.me/…" className="field" />
        </div>
        <p className="self-end text-xs text-muted">Contact details are shown only to signed-in, approved members.</p>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="user">Connected account</label>
          <select id="user" name="user" defaultValue={a?.user_id ?? ""} className="field">
            <option value="">Not connected</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name} · {u.email}</option>)}
          </select>
          <p className="mt-1.5 text-xs text-muted">The connected person can edit this record and decide whether it is visible.</p>
        </div>
        <fieldset className="space-y-2 rounded-md bg-odaa-50 p-4 sm:col-span-2">
          <legend className="sr-only">Visibility</legend>
          <label className="flex gap-3 text-sm"><input type="checkbox" name="consent" defaultChecked={a?.consent} className="mt-0.5 h-5 w-5 accent-odaa-700" /><span><b>Visible in the public directory and map.</b> Only tick this if the person has agreed.</span></label>
          <label className="flex gap-3 pt-2 text-sm"><input type="checkbox" name="mentor" defaultChecked={a?.mentor} className="mt-0.5 h-5 w-5 accent-odaa-700" /><span><b>Available as a mentor.</b></span></label>
        </fieldset>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button className="btn btn-primary">Save</button>
          <Link href="/admin/directory" className="btn btn-secondary">Cancel</Link>
        </div>
      </form>
      {a && (
        <ConfirmForm action={deleteAlumnus} message={`Delete ${a.name} from the directory? This cannot be undone.`} className="mt-6">
          <input type="hidden" name="id" value={a.id} />
          <button className="text-sm font-bold text-oro-red hover:underline">Delete this record</button>
        </ConfirmForm>
      )}
    </>
  );
}
