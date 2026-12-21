import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmForm } from "@/components/confirm-form";
import { FormError } from "@/components/admin-ui";
import { JOB_TYPES } from "@/lib/form";
import { getPool } from "@/lib/pool";
import { deleteJob, saveJob } from "../../actions";

export const metadata = { title: "Opportunity" };

export default async function EditJob({ params, searchParams }: PageProps<"/admin/opportunities/[id]">) {
  const { id } = await params;
  const { e } = await searchParams;
  const isNew = id === "new";
  const j = isNew ? undefined : (await getPool().query(`SELECT *, to_char(deadline,'YYYY-MM-DD') AS deadline_str FROM jobs WHERE id = $1`, [Number(id) || 0])).rows[0];
  if (!isNew && !j) notFound();
  return (
    <>
      <Link href="/admin/opportunities" className="mb-6 inline-block text-sm font-bold text-odaa-800 underline underline-offset-4">← Back to opportunities</Link>
      <FormError show={!!e}>Please fill in the required fields. A link must start with https://</FormError>
      <form action={saveJob} className="panel grid gap-4 p-4 sm:grid-cols-2 sm:p-5 sm:p-8">
        <input type="hidden" name="id" value={j?.id ?? 0} />
        <h2 className="t-h3 text-odaa-900 sm:col-span-2">{j ? "Edit opportunity" : "New opportunity"}</h2>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">Title</label>
          <input id="title" name="title" required maxLength={160} defaultValue={j?.title} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="company">Organisation or provider</label>
          <input id="company" name="company" required maxLength={120} defaultValue={j?.company} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="location">Location</label>
          <input id="location" name="location" required maxLength={120} defaultValue={j?.location} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="type">Type</label>
          <select id="type" name="type" defaultValue={j?.type ?? "Job"} className="field">
            {[...new Set([...JOB_TYPES, j?.type ?? "Job"])].map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="posted_by">Shared by</label>
          <input id="posted_by" name="posted_by" required maxLength={120} defaultValue={j?.posted_by} placeholder="Name or alumni committee" className="field" />
        </div>
        <div>
          <label className="label" htmlFor="deadline">Application deadline (optional)</label>
          <input id="deadline" name="deadline" type="date" defaultValue={j?.deadline_str ?? ""} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="link">Link to apply or learn more (optional)</label>
          <input id="link" name="link" type="url" inputMode="url" placeholder="https://…" maxLength={500} defaultValue={j?.link ?? ""} className="field" />
        </div>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button className="btn btn-primary">{j ? "Save changes" : "Add opportunity"}</button>
          <Link href="/admin/opportunities" className="btn btn-secondary">Cancel</Link>
        </div>
      </form>
      {j && (
        <ConfirmForm action={deleteJob} message={`Delete "${j.title}"?`} className="mt-6">
          <input type="hidden" name="id" value={j.id} />
          <button className="text-sm font-bold text-oro-red hover:underline">Delete this opportunity</button>
        </ConfirmForm>
      )}
    </>
  );
}
