"use server";

import { loadSampleContent } from "@/lib/schema";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PoolClient } from "pg";
import { getPool } from "@/lib/pool";
import { requireAdmin } from "@/lib/viewer";
import { isCountry } from "@/lib/countries";
import { bool, cleanEmail, cleanPhone, cleanUrl, int, slugify, str, validBatch, EVENT_KINDS, FIELDS, NEWS_CATEGORIES, SCHOOLS } from "@/lib/form";

const inList = (l: readonly string[], v: string) => l.includes(v);
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const publicPaths = (...p: string[]) => ["/", ...p].forEach((x) => revalidatePath(x));

async function tx<T>(fn: (c: PoolClient) => Promise<T>) {
  const c = await getPool().connect();
  try {
    await c.query("BEGIN");
    const r = await fn(c);
    await c.query("COMMIT");
    return r;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/* ───────────── Members ───────────── */

// link: "none" | "new" (create from the application) | an alumni id
async function applyLink(c: PoolClient, userId: string, link: string) {
  await c.query(`UPDATE alumni SET user_id = NULL WHERE user_id = $1`, [userId]);
  if (link === "none" || !link) return null;
  if (link === "new") {
    const u = (await c.query(`SELECT name FROM "user" WHERE id = $1`, [userId])).rows[0];
    const a = (await c.query(`SELECT * FROM applications WHERE user_id = $1`, [userId])).rows[0];
    if (!u || !a) return "no-application";
    await c.query(
      `INSERT INTO alumni (name,batch,school,profession,employer,city,country,field,mentor,bio,consent,user_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,false,'',false,$9)`,
      [u.name, a.batch, a.school, a.profession || "Alumnus", a.employer, a.city, a.country, a.field, userId],
    );
    return null;
  }
  const id = Number(link);
  if (!Number.isInteger(id)) return "bad-link";
  const r = await c.query(`UPDATE alumni SET user_id = $1, updated_at = now() WHERE id = $2 AND user_id IS NULL`, [userId, id]);
  return r.rowCount ? null : "taken";
}

export async function approveMember(fd: FormData) {
  await requireAdmin();
  const userId = str(fd, "userId");
  const err = await tx(async (c) => {
    const e = await applyLink(c, userId, str(fd, "link"));
    if (e) throw Object.assign(new Error(e), { soft: e });
    await c.query(`UPDATE "user" SET status = 'approved', "updatedAt" = now() WHERE id = $1`, [userId]);
    return null;
  }).catch((e) => (e.soft as string) ?? Promise.reject(e));
  publicPaths("/admin/members", "/account");
  redirect(`/admin/members?status=pending&msg=${err ?? "approved"}`);
}

export async function rejectMember(fd: FormData) {
  await requireAdmin();
  await getPool().query(`UPDATE "user" SET status = 'rejected', "updatedAt" = now() WHERE id = $1 AND role <> 'admin'`, [str(fd, "userId")]);
  revalidatePath("/admin/members");
  redirect("/admin/members?status=pending&msg=rejected");
}

export async function reopenMember(fd: FormData) {
  await requireAdmin();
  await getPool().query(`UPDATE "user" SET status = 'pending', "updatedAt" = now() WHERE id = $1 AND role <> 'admin'`, [str(fd, "userId")]);
  revalidatePath("/admin/members");
  redirect(`/admin/members?status=${str(fd, "back") || "pending"}&msg=reopened`);
}

export async function relinkMember(fd: FormData) {
  await requireAdmin();
  const userId = str(fd, "userId");
  const err = await tx((c) => applyLink(c, userId, str(fd, "link")));
  publicPaths("/admin/members", "/admin/directory", "/directory", "/account");
  redirect(`/admin/members?status=approved&msg=${err ?? "linked"}`);
}

export async function setRole(fd: FormData) {
  const me = await requireAdmin();
  const userId = str(fd, "userId");
  const role = str(fd, "role") === "admin" ? "admin" : "member";
  if (userId === me.id) redirect("/admin/members?status=approved&msg=self");
  await getPool().query(`UPDATE "user" SET role = $2, status = CASE WHEN $2 = 'admin' THEN 'approved' ELSE status END WHERE id = $1`, [userId, role]);
  revalidatePath("/admin/members");
  redirect(`/admin/members?status=approved&msg=${role === "admin" ? "promoted" : "demoted"}`);
}

export async function deleteMember(fd: FormData) {
  const me = await requireAdmin();
  const userId = str(fd, "userId");
  if (userId === me.id) redirect("/admin/members?msg=self");
  await getPool().query(`DELETE FROM "user" WHERE id = $1`, [userId]);
  publicPaths("/admin/members", "/admin/directory", "/directory");
  redirect(`/admin/members?status=${str(fd, "back") || "pending"}&msg=deleted`);
}

/* ───────────── Directory ───────────── */

export async function saveAlumnus(fd: FormData) {
  await requireAdmin();
  const id = int(fd, "id");
  const f = {
    name: str(fd, "name", 120), batch: int(fd, "batch"), school: str(fd, "school"), profession: str(fd, "profession", 120),
    employer: str(fd, "employer", 120), city: str(fd, "city", 80), country: str(fd, "country"), field: str(fd, "field"),
    bio: str(fd, "bio", 600), mentor: bool(fd, "mentor"), consent: bool(fd, "consent"), user: str(fd, "user"),
    email: cleanEmail(str(fd, "contact_email", 120)), linkedin: cleanUrl(str(fd, "linkedin", 300)), phone: cleanPhone(str(fd, "phone", 30)),
  };
  const back = id ? `/admin/directory/${id}` : "/admin/directory/new";
  if (!f.name || !validBatch(f.batch) || !inList(SCHOOLS, f.school) || !isCountry(f.country) || !f.profession) redirect(`${back}?e=1`);
  if (f.email === null || f.linkedin === null || f.phone === null) redirect(`${back}?e=contact`);
  if (!f.field) f.field = "Other";
  const user = f.user || null;
  try {
    if (id) {
      await getPool().query(
        `UPDATE alumni SET name=$2,batch=$3,school=$4,profession=$5,employer=$6,city=$7,country=$8,field=$9,bio=$10,mentor=$11,consent=$12,user_id=$13,contact_email=$14,linkedin=$15,phone=$16,updated_at=now() WHERE id=$1`,
        [id, f.name, f.batch, f.school, f.profession, f.employer, f.city, f.country, f.field, f.bio, f.mentor, f.consent, user, f.email, f.linkedin, f.phone],
      );
    } else {
      await getPool().query(
        `INSERT INTO alumni (name,batch,school,profession,employer,city,country,field,bio,mentor,consent,user_id,contact_email,linkedin,phone)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [f.name, f.batch, f.school, f.profession, f.employer, f.city, f.country, f.field, f.bio, f.mentor, f.consent, user, f.email, f.linkedin, f.phone],
      );
    }
  } catch (e) {
    if (["23505", "23503"].includes((e as { code?: string }).code ?? "")) redirect(`${back}?e=linked`); // that account already has a profile
    throw e;
  }
  publicPaths("/admin/directory", "/directory", "/map", "/account");
  redirect("/admin/directory?msg=saved");
}

export async function deleteAlumnus(fd: FormData) {
  await requireAdmin();
  await getPool().query(`DELETE FROM alumni WHERE id = $1`, [int(fd, "id")]);
  publicPaths("/admin/directory", "/directory", "/map", "/account");
  redirect("/admin/directory?msg=deleted");
}

/* ───────────── News ───────────── */

export async function saveNews(fd: FormData) {
  await requireAdmin();
  const id = int(fd, "id");
  const title = str(fd, "title", 160), date = str(fd, "date"), category = str(fd, "category");
  const excerpt = str(fd, "excerpt", 300), body = str(fd, "body", 20000);
  const back = id ? `/admin/news/${id}` : "/admin/news/new";
  if (!title || !isDate(date) || !inList(NEWS_CATEGORIES, category) || !excerpt || !body) redirect(`${back}?e=1`);
  if (id) {
    await getPool().query(`UPDATE news SET title=$2,date=$3,category=$4,excerpt=$5,body=$6 WHERE id=$1`, [id, title, date, category, excerpt, body]);
  } else {
    const base = slugify(title);
    let slug = base;
    for (let n = 2; (await getPool().query(`SELECT 1 FROM news WHERE slug = $1`, [slug])).rowCount; n++) slug = `${base}-${n}`;
    await getPool().query(`INSERT INTO news (slug,title,date,category,excerpt,body) VALUES ($1,$2,$3,$4,$5,$6)`, [slug, title, date, category, excerpt, body]);
  }
  publicPaths("/admin/news", "/news");
  redirect("/admin/news?msg=saved");
}

export async function deleteNews(fd: FormData) {
  await requireAdmin();
  await getPool().query(`DELETE FROM news WHERE id = $1`, [int(fd, "id")]);
  publicPaths("/admin/news", "/news");
  redirect("/admin/news?msg=deleted");
}

/* ───────────── Events ───────────── */

export async function saveEvent(fd: FormData) {
  await requireAdmin();
  const id = int(fd, "id");
  const title = str(fd, "title", 160), date = str(fd, "date"), location = str(fd, "location", 160);
  const kind = str(fd, "kind"), blurb = str(fd, "blurb", 600);
  const back = id ? `/admin/events/${id}` : "/admin/events/new";
  if (!title || !isDate(date) || !location || !inList(EVENT_KINDS, kind) || !blurb) redirect(`${back}?e=1`);
  if (id) await getPool().query(`UPDATE events SET title=$2,date=$3,location=$4,kind=$5,blurb=$6 WHERE id=$1`, [id, title, date, location, kind, blurb]);
  else await getPool().query(`INSERT INTO events (title,date,location,kind,blurb) VALUES ($1,$2,$3,$4,$5)`, [title, date, location, kind, blurb]);
  publicPaths("/admin/events", "/events");
  redirect("/admin/events?msg=saved");
}

export async function deleteEvent(fd: FormData) {
  await requireAdmin();
  await getPool().query(`DELETE FROM events WHERE id = $1`, [int(fd, "id")]);
  publicPaths("/admin/events", "/events");
  redirect("/admin/events?msg=deleted");
}

/* ───────────── Opportunities ───────────── */

export async function saveJob(fd: FormData) {
  await requireAdmin();
  const id = int(fd, "id");
  const title = str(fd, "title", 160), company = str(fd, "company", 120), location = str(fd, "location", 120);
  const type = str(fd, "type", 40), posted = str(fd, "posted_by", 120);
  const link = str(fd, "link", 500), deadline = str(fd, "deadline");
  const back = id ? `/admin/opportunities/${id}` : "/admin/opportunities/new";
  if (!title || !company || !location || !type || !posted) redirect(`${back}?e=1`);
  if (link && !/^https?:\/\/\S+$/i.test(link)) redirect(`${back}?e=1`);
  if (deadline && !isDate(deadline)) redirect(`${back}?e=1`);
  if (id) await getPool().query(`UPDATE jobs SET title=$2,company=$3,location=$4,type=$5,posted_by=$6,link=$7,deadline=$8 WHERE id=$1`, [id, title, company, location, type, posted, link, deadline || null]);
  else await getPool().query(`INSERT INTO jobs (title,company,location,type,posted_by,link,deadline) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [title, company, location, type, posted, link, deadline || null]);
  publicPaths("/admin/opportunities", "/opportunities");
  redirect("/admin/opportunities?msg=saved");
}

export async function deleteJob(fd: FormData) {
  await requireAdmin();
  await getPool().query(`DELETE FROM jobs WHERE id = $1`, [int(fd, "id")]);
  publicPaths("/admin/opportunities", "/opportunities");
  redirect("/admin/opportunities?msg=deleted");
}

/* ───────────── Sample content ───────────── */

export async function loadSamples() {
  await requireAdmin();
  await loadSampleContent();
  publicPaths("/admin", "/admin/directory", "/admin/news", "/admin/events", "/admin/opportunities", "/directory", "/news", "/events", "/opportunities", "/map");
  redirect("/admin?msg=loaded");
}

export async function removeSampleContent() {
  await requireAdmin();
  await tx(async (c) => {
    await c.query(`DELETE FROM alumni WHERE demo = true AND user_id IS NULL`);
    await c.query(`DELETE FROM events WHERE demo = true`);
    await c.query(`DELETE FROM jobs WHERE demo = true`);
    await c.query(`DELETE FROM news WHERE demo = true`);
  });
  publicPaths("/admin", "/admin/directory", "/admin/news", "/admin/events", "/admin/opportunities", "/directory", "/news", "/events", "/opportunities", "/map");
  redirect("/admin?msg=samples");
}

/* ───────────── Bulk actions ───────────── */

const idList = (fd: FormData) => fd.getAll("ids").map((v) => String(v)).filter(Boolean).slice(0, 500);
const backTo = (fd: FormData, prefix: string) => {
  const b = str(fd, "back", 600);
  return b.startsWith(prefix) ? b : prefix;
};
const withMsg = (url: string, msg: string) => `${url}${url.includes("?") ? "&" : "?"}msg=${encodeURIComponent(msg)}`;

export async function bulkAlumni(fd: FormData) {
  await requireAdmin();
  const ids = idList(fd).map(Number).filter(Number.isInteger);
  const op = str(fd, "op");
  const back = backTo(fd, "/admin/directory");
  if (!ids.length) redirect(back);
  const pool = getPool();
  if (op === "show") await pool.query(`UPDATE alumni SET consent = true, updated_at = now() WHERE id = ANY($1::int[])`, [ids]);
  else if (op === "hide") await pool.query(`UPDATE alumni SET consent = false, updated_at = now() WHERE id = ANY($1::int[])`, [ids]);
  else if (op === "delete") await pool.query(`DELETE FROM alumni WHERE id = ANY($1::int[])`, [ids]);
  else redirect(back);
  publicPaths("/admin/directory", "/directory", "/map", "/account");
  redirect(withMsg(back, `bulk:${ids.length}`));
}

export async function bulkMembers(fd: FormData) {
  const me = await requireAdmin();
  const ids = idList(fd).filter((i) => i !== me.id);
  const op = str(fd, "op");
  const back = backTo(fd, "/admin/members");
  if (!ids.length) redirect(back);
  const status = { approve: "approved", decline: "rejected", pending: "pending" }[op];
  if (!status) redirect(back);
  await getPool().query(`UPDATE "user" SET status = $2, "updatedAt" = now() WHERE id = ANY($1::text[]) AND role <> 'admin'`, [ids, status]);
  publicPaths("/admin/members", "/account");
  redirect(withMsg(back, `bulk:${ids.length}`));
}
