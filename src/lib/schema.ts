import { getPool } from "./pool";
import { alumni, events, jobs, news } from "./seed";

// Creates every table on first use (idempotent, guarded by an advisory lock so concurrent cold starts
// don't race), then loads the sample content once. Safe to run on every deploy.
let ready: Promise<void> | null = null;
export function ensureSchema() {
  if (!process.env.DATABASE_URL) return Promise.resolve();
  return (ready ??= run().catch((e) => { ready = null; throw e; }));
}

async function run() {
  const c = await getPool().connect();
  try {
    // One transaction with a transaction-scoped lock: it is released automatically on commit, rollback or a dropped
    // connection, so a frozen serverless instance can never leave the lock held and block everyone else.
    await c.query("BEGIN");
    await c.query("SET LOCAL lock_timeout = '20s'");
    await c.query("SELECT pg_advisory_xact_lock(727002)");
    for (const stmt of DDL) await c.query(stmt);
    await c.query(`ALTER TABLE news ADD COLUMN IF NOT EXISTS demo boolean NOT NULL DEFAULT false`);
    if (process.env.SEED_DEMO !== "0") { await seedOnce(c); await fixSampleYears(c); await markSampleContent(c); }
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

const DDL = [
  // Better Auth core tables
  `CREATE TABLE IF NOT EXISTS "user" (
    id text PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE,
    "emailVerified" boolean NOT NULL DEFAULT false, image text,
    "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(),
    role text NOT NULL DEFAULT 'member', status text NOT NULL DEFAULT 'pending')`,
  `CREATE TABLE IF NOT EXISTS session (
    id text PRIMARY KEY, "expiresAt" timestamptz NOT NULL, token text NOT NULL UNIQUE,
    "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(),
    "ipAddress" text, "userAgent" text, "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE)`,
  `CREATE INDEX IF NOT EXISTS session_user_idx ON session ("userId")`,
  `CREATE TABLE IF NOT EXISTS account (
    id text PRIMARY KEY, "accountId" text NOT NULL, "providerId" text NOT NULL,
    "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    "accessToken" text, "refreshToken" text, "idToken" text,
    "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, scope text, password text,
    "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS account_user_idx ON account ("userId")`,
  `CREATE TABLE IF NOT EXISTS verification (
    id text PRIMARY KEY, identifier text NOT NULL, value text NOT NULL, "expiresAt" timestamptz NOT NULL,
    "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS "rateLimit" (id text PRIMARY KEY, key text NOT NULL, count integer NOT NULL, "lastRequest" bigint NOT NULL)`,

  // Platform content
  `CREATE TABLE IF NOT EXISTS alumni (
    id serial PRIMARY KEY, name text NOT NULL, batch int NOT NULL, school text NOT NULL,
    profession text NOT NULL, employer text NOT NULL, city text NOT NULL, country text NOT NULL,
    field text NOT NULL, mentor boolean NOT NULL DEFAULT false, bio text NOT NULL DEFAULT '',
    consent boolean NOT NULL DEFAULT false)`,
  `ALTER TABLE alumni ADD COLUMN IF NOT EXISTS consent boolean NOT NULL DEFAULT false`,
  `ALTER TABLE alumni ADD COLUMN IF NOT EXISTS demo boolean NOT NULL DEFAULT false`,
  `ALTER TABLE alumni ADD COLUMN IF NOT EXISTS user_id text UNIQUE REFERENCES "user"(id) ON DELETE SET NULL`,
  `ALTER TABLE alumni ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()`,
  `CREATE TABLE IF NOT EXISTS events (
    id serial PRIMARY KEY, title text NOT NULL, date date NOT NULL, location text NOT NULL,
    kind text NOT NULL, blurb text NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS jobs (
    id serial PRIMARY KEY, title text NOT NULL, company text NOT NULL, location text NOT NULL,
    type text NOT NULL, posted_by text NOT NULL)`,
  `ALTER TABLE jobs ADD COLUMN IF NOT EXISTS link text NOT NULL DEFAULT ''`,
  `ALTER TABLE jobs ADD COLUMN IF NOT EXISTS deadline date`,
  `ALTER TABLE alumni ADD COLUMN IF NOT EXISTS contact_email text NOT NULL DEFAULT ''`,
  `ALTER TABLE alumni ADD COLUMN IF NOT EXISTS linkedin text NOT NULL DEFAULT ''`,
  `ALTER TABLE alumni ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT ''`,
  `ALTER TABLE jobs ADD COLUMN IF NOT EXISTS demo boolean NOT NULL DEFAULT false`,
  `ALTER TABLE events ADD COLUMN IF NOT EXISTS demo boolean NOT NULL DEFAULT false`,
  `CREATE TABLE IF NOT EXISTS news (
    id serial PRIMARY KEY, slug text NOT NULL UNIQUE, title text NOT NULL, date date NOT NULL,
    category text NOT NULL, excerpt text NOT NULL, body text NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS members (
    id serial PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE, batch int NOT NULL,
    school text NOT NULL, profession text, city text, country text, mentor boolean NOT NULL DEFAULT false,
    consent boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now())`,
  // What an applicant tells the committee so it can match them to an alumni record
  `CREATE TABLE IF NOT EXISTS applications (
    user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    batch int NOT NULL, school text NOT NULL, country text NOT NULL, city text NOT NULL DEFAULT '',
    profession text NOT NULL DEFAULT '', employer text NOT NULL DEFAULT '', field text NOT NULL DEFAULT 'Other',
    note text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS meta (key text PRIMARY KEY, value text NOT NULL)`,
];

type Client = { query: (q: string, v?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> };

// Sample content goes in once. If a database from the earlier proof of concept is found (sample data,
// no admin ever existed), it is replaced once so every record carries the new flags.
async function seedOnce(c: Client) {
  const done = await c.query(`SELECT 1 FROM meta WHERE key = 'demo_seeded'`);
  if (done.rows.length) return;
  await c.query(`TRUNCATE alumni, events, jobs, news RESTART IDENTITY`);
  for (const a of alumni)
    await c.query(
      `INSERT INTO alumni (name,batch,school,profession,employer,city,country,field,mentor,bio,consent,demo)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true)`,
      [a.name, a.batch, a.school, a.profession, a.employer, a.city, a.country, a.field, a.mentor, a.bio, a.consent ?? true],
    );
  for (const e of events)
    await c.query(`INSERT INTO events (title,date,location,kind,blurb,demo) VALUES ($1,$2,$3,$4,$5,true)`, [e.title, e.date, e.location, e.kind, e.blurb]);
  for (const j of jobs)
    await c.query(`INSERT INTO jobs (title,company,location,type,posted_by,link,deadline,demo) VALUES ($1,$2,$3,$4,$5,$6,$7,true)`, [j.title, j.company, j.location, j.type, j.posted_by, j.link ?? "", j.deadline ?? null]);
  for (const n of news)
    await c.query(`INSERT INTO news (slug,title,date,category,excerpt,body,demo) VALUES ($1,$2,$3,$4,$5,$6,true)`, [n.slug, n.title, n.date, n.category, n.excerpt, n.body]);
  await c.query(`INSERT INTO meta (key, value) VALUES ('demo_seeded', now()::text)`);
}

// Events, news and opportunities from the original sample content get the sample flag once, matched by title,
// so anything an admin wrote themselves is never touched by "Remove sample content".
async function markSampleContent(c: Client) {
  const done = await c.query(`SELECT 1 FROM meta WHERE key = 'sample_flags_v1'`);
  if (done.rows.length) return;
  await c.query(`UPDATE events SET demo = true WHERE title = ANY($1::text[])`, [events.map((e) => e.title)]);
  await c.query(`UPDATE jobs SET demo = true WHERE title = ANY($1::text[])`, [jobs.map((j) => j.title)]);
  await c.query(`UPDATE news SET demo = true WHERE slug = ANY($1::text[])`, [news.map((n) => n.slug)]);
  await c.query(`INSERT INTO meta (key, value) VALUES ('sample_flags_v1', now()::text)`);
}

// ODASBS opened in 2014, so earlier sample class years were impossible. Remap them once (sample rows only).
async function fixSampleYears(c: Client) {
  const done = await c.query(`SELECT 1 FROM meta WHERE key = 'sample_years_v2'`);
  if (done.rows.length) return;
  await c.query(`UPDATE alumni SET batch = 2017 + ((batch - 2006) * 9) / 13 WHERE demo = true AND batch < 2017`);
  await c.query(`INSERT INTO meta (key, value) VALUES ('sample_years_v2', now()::text)`);
}

// Admin tool: put the sample students, events, articles and opportunities back. Never duplicates, never touches
// anything an admin wrote (matched by name+class, title, or slug).
export async function loadSampleContent() {
  await ensureSchema();
  const c = await getPool().connect();
  try {
    await c.query("BEGIN");
    for (const a of alumni)
      await c.query(
        `INSERT INTO alumni (name,batch,school,profession,employer,city,country,field,mentor,bio,consent,demo)
         SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true
         WHERE NOT EXISTS (SELECT 1 FROM alumni WHERE name = $1 AND batch = $2)`,
        [a.name, a.batch, a.school, a.profession, a.employer, a.city, a.country, a.field, a.mentor, a.bio, a.consent ?? true]);
    for (const e of events)
      await c.query(`INSERT INTO events (title,date,location,kind,blurb,demo) SELECT $1,$2,$3,$4,$5,true WHERE NOT EXISTS (SELECT 1 FROM events WHERE title = $1)`,
        [e.title, e.date, e.location, e.kind, e.blurb]);
    for (const n of news)
      await c.query(`INSERT INTO news (slug,title,date,category,excerpt,body,demo) VALUES ($1,$2,$3,$4,$5,$6,true) ON CONFLICT (slug) DO NOTHING`,
        [n.slug, n.title, n.date, n.category, n.excerpt, n.body]);
    for (const j of jobs)
      await c.query(`INSERT INTO jobs (title,company,location,type,posted_by,link,deadline,demo) SELECT $1,$2,$3,$4,$5,$6,$7,true WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE title = $1)`,
        [j.title, j.company, j.location, j.type, j.posted_by, j.link ?? "", j.deadline ?? null]);
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

// Developer tool: wipe content and reload the sample data (never touches accounts).
export async function resetDemo() {
  await ensureSchema();
  await getPool().query(`DELETE FROM meta WHERE key = 'demo_seeded'`);
  ready = null;
  await ensureSchema();
}
