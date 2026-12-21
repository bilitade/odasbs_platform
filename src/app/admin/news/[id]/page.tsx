import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmForm } from "@/components/confirm-form";
import { FormError } from "@/components/admin-ui";
import { NEWS_CATEGORIES } from "@/lib/form";
import { getPool } from "@/lib/pool";
import { deleteNews, saveNews } from "../../actions";

export const metadata = { title: "Article" };

export default async function EditNews({ params, searchParams }: PageProps<"/admin/news/[id]">) {
  const { id } = await params;
  const { e } = await searchParams;
  const isNew = id === "new";
  const n = isNew ? undefined : (await getPool().query(`SELECT id, slug, title, category, excerpt, body, to_char(date,'YYYY-MM-DD') AS date FROM news WHERE id = $1`, [Number(id) || 0])).rows[0];
  if (!isNew && !n) notFound();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <Link href="/admin/news" className="mb-6 inline-block text-sm font-bold text-odaa-800 underline underline-offset-4">← Back to news</Link>
      <FormError show={!!e}>Please fill in every field.</FormError>
      <form action={saveNews} className="panel grid gap-4 p-4 sm:grid-cols-2 sm:p-5 sm:p-8">
        <input type="hidden" name="id" value={n?.id ?? 0} />
        <h2 className="t-h3 text-odaa-900 sm:col-span-2">{n ? "Edit article" : "New article"}</h2>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">Title</label>
          <input id="title" name="title" required maxLength={160} defaultValue={n?.title} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="date">Date</label>
          <input id="date" name="date" type="date" required defaultValue={n?.date ?? today} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="category">Category</label>
          <select id="category" name="category" defaultValue={n?.category ?? "Announcement"} className="field">
            {[...new Set([...NEWS_CATEGORIES, n?.category ?? "Announcement"])].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="excerpt">Summary</label>
          <textarea id="excerpt" name="excerpt" rows={2} required maxLength={300} defaultValue={n?.excerpt} className="field !py-2.5" />
          <p className="mt-1.5 text-xs text-muted">One or two sentences shown on listing pages.</p>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="body">Article</label>
          <textarea id="body" name="body" rows={14} required defaultValue={n?.body} className="field !py-2.5 leading-relaxed" />
          <p className="mt-1.5 text-xs text-muted">Leave a blank line between paragraphs.</p>
        </div>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button className="btn btn-primary">{n ? "Save changes" : "Publish"}</button>
          <Link href="/admin/news" className="btn btn-secondary">Cancel</Link>
          {n && <Link href={`/news/${n.slug}`} className="btn btn-secondary" target="_blank">View live</Link>}
        </div>
      </form>
      {n && (
        <ConfirmForm action={deleteNews} message={`Delete "${n.title}"? This cannot be undone.`} className="mt-6">
          <input type="hidden" name="id" value={n.id} />
          <button className="text-sm font-bold text-oro-red hover:underline">Delete this article</button>
        </ConfirmForm>
      )}
    </>
  );
}
