import { sql } from "../src/lib/sql";
import { alumni, events, jobs } from "../src/lib/seed";

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL not set");

  await sql`CREATE TABLE IF NOT EXISTS alumni (
    id serial PRIMARY KEY, name text NOT NULL, batch int NOT NULL, school text NOT NULL,
    profession text NOT NULL, employer text NOT NULL, city text NOT NULL, country text NOT NULL,
    field text NOT NULL, mentor boolean NOT NULL DEFAULT false, bio text NOT NULL DEFAULT '')`;
  await sql`CREATE TABLE IF NOT EXISTS events (
    id serial PRIMARY KEY, title text NOT NULL, date date NOT NULL, location text NOT NULL,
    kind text NOT NULL, blurb text NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS jobs (
    id serial PRIMARY KEY, title text NOT NULL, company text NOT NULL, location text NOT NULL,
    type text NOT NULL, posted_by text NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS members (
    id serial PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE, batch int NOT NULL,
    school text NOT NULL, profession text, city text, country text, mentor boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now())`;

  await sql`TRUNCATE alumni, events, jobs RESTART IDENTITY`;
  for (const a of alumni)
    await sql`INSERT INTO alumni (name,batch,school,profession,employer,city,country,field,mentor,bio)
      VALUES (${a.name},${a.batch},${a.school},${a.profession},${a.employer},${a.city},${a.country},${a.field},${a.mentor},${a.bio})`;
  for (const e of events)
    await sql`INSERT INTO events (title,date,location,kind,blurb) VALUES (${e.title},${e.date},${e.location},${e.kind},${e.blurb})`;
  for (const j of jobs)
    await sql`INSERT INTO jobs (title,company,location,type,posted_by) VALUES (${j.title},${j.company},${j.location},${j.type},${j.posted_by})`;
  console.log("Seeded.");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
