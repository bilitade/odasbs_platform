import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmForm } from "@/components/confirm-form";
import { FormError } from "@/components/admin-ui";
import { EVENT_KINDS } from "@/lib/form";
import { getPool } from "@/lib/pool";
import { deleteEvent, saveEvent } from "../../actions";

export const metadata = { title: "Event" };

export default async function EditEvent({ params, searchParams }: PageProps<"/admin/events/[id]">) {
  const { id } = await params;
  const { e } = await searchParams;
  const isNew = id === "new";
  const ev = isNew ? undefined : (await getPool().query(`SELECT id, title, kind, location, blurb, to_char(date,'YYYY-MM-DD') AS date FROM events WHERE id = $1`, [Number(id) || 0])).rows[0];
  if (!isNew && !ev) notFound();
  return (
    <>
      <Link href="/admin/events" className="mb-6 inline-block text-sm font-bold text-odaa-800 underline underline-offset-4">← Back to events</Link>
      <FormError show={!!e}>Please fill in every field.</FormError>
      <form action={saveEvent} className="panel grid gap-4 p-4 sm:grid-cols-2 sm:p-5 sm:p-8">
        <input type="hidden" name="id" value={ev?.id ?? 0} />
        <h2 className="t-h3 text-odaa-900 sm:col-span-2">{ev ? "Edit event" : "New event"}</h2>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">Title</label>
          <input id="title" name="title" required maxLength={160} defaultValue={ev?.title} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="date">Date</label>
          <input id="date" name="date" type="date" required defaultValue={ev?.date} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="kind">Type</label>
          <select id="kind" name="kind" defaultValue={ev?.kind ?? "Meetup"} className="field">
            {[...new Set([...EVENT_KINDS, ev?.kind ?? "Meetup"])].map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="location">Where</label>
          <input id="location" name="location" required maxLength={160} defaultValue={ev?.location} placeholder="City, venue or Online" className="field" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="blurb">Description</label>
          <textarea id="blurb" name="blurb" rows={4} required maxLength={600} defaultValue={ev?.blurb} className="field !py-2.5" />
        </div>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button className="btn btn-primary">{ev ? "Save changes" : "Add event"}</button>
          <Link href="/admin/events" className="btn btn-secondary">Cancel</Link>
        </div>
      </form>
      {ev && (
        <ConfirmForm action={deleteEvent} message={`Delete "${ev.title}"?`} className="mt-6">
          <input type="hidden" name="id" value={ev.id} />
          <button className="text-sm font-bold text-oro-red hover:underline">Delete this event</button>
        </ConfirmForm>
      )}
    </>
  );
}
