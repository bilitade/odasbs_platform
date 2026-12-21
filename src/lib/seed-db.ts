import { sql } from "./sql";
import { alumni, events, jobs, news } from "./seed";

export async function seedDatabase() {
  await sql`CREATE TABLE IF NOT EXISTS alumni (
    id serial PRIMARY KEY, name text NOT NULL, batch int NOT NULL, school text NOT NULL,
    profession text NOT NULL, employer text NOT NULL, city text NOT NULL, country text NOT NULL,
    field text NOT NULL, mentor boolean NOT NULL DEFAULT false, bio text NOT NULL DEFAULT '',
    consent boolean NOT NULL DEFAULT false)`;
  await sql`CREATE TABLE IF NOT EXISTS events (
    id serial PRIMARY KEY, title text NOT NULL, date date NOT NULL, location text NOT NULL,
    kind text NOT NULL, blurb text NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS jobs (
    id serial PRIMARY KEY, title text NOT NULL, company text NOT NULL, location text NOT NULL,
    type text NOT NULL, posted_by text NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS members (
    id serial PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE, batch int NOT NULL,
    school text NOT NULL, profession text, city text, country text, mentor boolean NOT NULL DEFAULT false,
    consent boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS news (
    id serial PRIMARY KEY, slug text NOT NULL UNIQUE, title text NOT NULL, date date NOT NULL,
    category text NOT NULL, excerpt text NOT NULL, body text NOT NULL)`;
  await sql`ALTER TABLE alumni ADD COLUMN IF NOT EXISTS consent boolean NOT NULL DEFAULT false`;
  await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS consent boolean NOT NULL DEFAULT false`;
  await sql`TRUNCATE alumni, events, jobs, news RESTART IDENTITY`;
  for (const a of alumni)
    await sql`INSERT INTO alumni (name,batch,school,profession,employer,city,country,field,mentor,bio,consent)
      VALUES (${a.name},${a.batch},${a.school},${a.profession},${a.employer},${a.city},${a.country},${a.field},${a.mentor},${a.bio},${a.consent ?? false})`;
  for (const e of events)
    await sql`INSERT INTO events (title,date,location,kind,blurb) VALUES (${e.title},${e.date},${e.location},${e.kind},${e.blurb})`;
  for (const j of jobs)
    await sql`INSERT INTO jobs (title,company,location,type,posted_by) VALUES (${j.title},${j.company},${j.location},${j.type},${j.posted_by})`;
  for (const n of news)
    await sql`INSERT INTO news (slug,title,date,category,excerpt,body) VALUES (${n.slug},${n.title},${n.date},${n.category},${n.excerpt},${n.body})`;
  return { news: news.length, alumni: alumni.length, events: events.length, jobs: jobs.length };
}
