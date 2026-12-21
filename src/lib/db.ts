import { sql } from "./sql";
import { alumni as seedAlumni, events as seedEvents, jobs as seedJobs } from "./seed";
import { news as seedNews } from "./seed";
import type { Alumnus, Event, Job, News } from "./seed";

// Without DATABASE_URL the app falls back to the sample data so `next build` and quick previews work.
export function hasDb() {
  return Boolean(process.env.DATABASE_URL);
}

const withIds = <T,>(rows: Omit<T & { id: number }, "id">[]) =>
  rows.map((r, i) => ({ ...r, id: i + 1 })) as unknown as T[];

export type Filters = {
  q?: string;
  country?: string;
  field?: string;
  school?: string;
  from?: number;
  to?: number;
  mentor?: boolean;
  sort?: "newest" | "oldest" | "name";
};

export async function getAlumni(f: Filters = {}): Promise<Alumnus[]> {
  let rows: Alumnus[];
  if (!hasDb()) {
    const q = f.q?.toLowerCase();
    rows = withIds<Alumnus>(seedAlumni as unknown as Omit<Alumnus, "id">[]).filter(
      (a) =>
        a.consent !== false &&
        (!q || [a.name, a.profession, a.employer, a.city].some((s) => s.toLowerCase().includes(q))) &&
        (!f.country || a.country === f.country) &&
        (!f.field || a.field === f.field) &&
        (!f.school || a.school === f.school) &&
        (!f.from || a.batch >= f.from) &&
        (!f.to || a.batch <= f.to) &&
        (!f.mentor || a.mentor),
    );
  } else {
    const q = f.q ? `%${f.q}%` : null;
    rows = (await sql`
      SELECT * FROM alumni
      WHERE consent = true
        AND (${q}::text IS NULL OR name ILIKE ${q} OR profession ILIKE ${q} OR employer ILIKE ${q} OR city ILIKE ${q})
        AND (${f.country ?? null}::text IS NULL OR country = ${f.country ?? null})
        AND (${f.field ?? null}::text IS NULL OR field = ${f.field ?? null})
        AND (${f.school ?? null}::text IS NULL OR school = ${f.school ?? null})
        AND (${f.from ?? null}::int IS NULL OR batch >= ${f.from ?? null})
        AND (${f.to ?? null}::int IS NULL OR batch <= ${f.to ?? null})
        AND (${f.mentor ?? false} = false OR mentor = true)`) as Alumnus[];
  }
  const by = f.sort ?? "newest";
  return rows.sort((a, b) =>
    by === "name" ? a.name.localeCompare(b.name) : by === "oldest" ? a.batch - b.batch || a.name.localeCompare(b.name) : b.batch - a.batch || a.name.localeCompare(b.name),
  );
}

export async function getAlumnus(id: number): Promise<Alumnus | null> {
  if (!hasDb()) return withIds<Alumnus>(seedAlumni as unknown as Omit<Alumnus, "id">[]).find((a) => a.id === id && a.consent !== false) ?? null;
  const rows = (await sql`SELECT * FROM alumni WHERE id = ${id} AND consent = true`) as Alumnus[];
  return rows[0] ?? null;
}

export async function getFacets() {
  const all = await getAlumni();
  const uniq = (k: "country" | "field" | "school") => [...new Set(all.map((a) => a[k]))].sort();
  const years = all.map((a) => a.batch);
  return {
    countries: uniq("country"),
    fields: uniq("field"),
    schools: uniq("school"),
    minYear: Math.min(...years),
    maxYear: Math.max(...years),
    total: all.length,
  };
}

export async function getEvents(): Promise<Event[]> {
  if (!hasDb()) return withIds<Event>(seedEvents);
  return (await sql`SELECT * FROM events ORDER BY date`) as Event[];
}

export async function getJobs(): Promise<Job[]> {
  if (!hasDb()) return withIds<Job>(seedJobs);
  return (await sql`SELECT * FROM jobs ORDER BY id DESC`) as Job[];
}

export async function getNews(): Promise<News[]> {
  if (!hasDb()) return withIds<News>(seedNews).sort((a, b) => b.date.localeCompare(a.date));
  return (await sql`SELECT * FROM news ORDER BY date DESC`) as News[];
}

export async function getNewsItem(slug: string): Promise<News | null> {
  if (!hasDb()) return withIds<News>(seedNews).find((n) => n.slug === slug) ?? null;
  const rows = (await sql`SELECT * FROM news WHERE slug = ${slug}`) as News[];
  return rows[0] ?? null;
}

export async function addMember(m: {
  name: string; email: string; batch: number; school: string;
  profession: string; city: string; country: string; mentor: boolean; consent: boolean;
}) {
  if (!hasDb()) return { ok: false as const, reason: "no-db" };
  await sql`
    INSERT INTO members (name, email, batch, school, profession, city, country, mentor, consent)
    VALUES (${m.name}, ${m.email}, ${m.batch}, ${m.school}, ${m.profession}, ${m.city}, ${m.country}, ${m.mentor}, ${m.consent})
    ON CONFLICT (email) DO NOTHING`;
  return { ok: true as const };
}
