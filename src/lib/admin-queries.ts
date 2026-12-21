import { getPool } from "./pool";
import { one, ordering, type SP } from "./admin-list";

type Built = { where: string; args: unknown[] };

function builder() {
  const conds: string[] = [];
  const args: unknown[] = [];
  const add = (cond: (n: string) => string, v: unknown) => { args.push(v); conds.push(cond(`$${args.length}`)); };
  return { conds, add, done: (): Built => ({ where: conds.length ? `WHERE ${conds.join(" AND ")}` : "", args }) };
}

/* ───────────── Alumni records ───────────── */

export const ALUMNI_SORTS = { name: "a.name", class: "a.batch", country: "a.country", field: "a.field", updated: "a.updated_at" };
const ALUMNI_FROM = `FROM alumni a LEFT JOIN "user" u ON u.id = a.user_id`;

function alumniWhere(sp: SP): Built {
  const b = builder();
  const q = one(sp.q);
  if (q) b.add((n) => `(a.name ILIKE ${n} OR a.city ILIKE ${n} OR a.country ILIKE ${n} OR a.profession ILIKE ${n} OR a.employer ILIKE ${n} OR u.email ILIKE ${n} OR a.contact_email ILIKE ${n})`, `%${q}%`);
  for (const k of ["country", "field", "school"] as const) { const v = one(sp[k]); if (v) b.add((n) => `a.${k} = ${n}`, v); }
  const from = parseInt(one(sp.from) ?? "", 10), to = parseInt(one(sp.to) ?? "", 10);
  if (from) b.add((n) => `a.batch >= ${n}`, from);
  if (to) b.add((n) => `a.batch <= ${n}`, to);
  const vis = one(sp.vis);
  if (vis === "visible") b.conds.push("a.consent = true");
  if (vis === "hidden") b.conds.push("a.consent = false");
  const lk = one(sp.link);
  if (lk === "linked") b.conds.push("a.user_id IS NOT NULL");
  if (lk === "unlinked") b.conds.push("a.user_id IS NULL");
  if (one(sp.mentor) === "1") b.conds.push("a.mentor = true");
  return b.done();
}

export async function listAlumni(sp: SP, page?: { size: number; offset: number }) {
  const { where, args } = alumniWhere(sp);
  const o = ordering(sp, ALUMNI_SORTS, "name");
  const total = Number((await getPool().query(`SELECT count(*) ${ALUMNI_FROM} ${where}`, args)).rows[0].count);
  const lim = page ? ` LIMIT ${page.size} OFFSET ${page.offset}` : "";
  const rows = (await getPool().query(
    `SELECT a.*, u.email AS account_email ${ALUMNI_FROM} ${where} ORDER BY ${o.sql}${lim}`, args)).rows;
  return { rows, total, sort: o.sort, dir: o.dir };
}

/* ───────────── Members (accounts) ───────────── */

export const MEMBER_SORTS = { joined: `u."createdAt"`, name: "u.name", status: "u.status", class: "p.batch", country: "p.country" };
const MEMBER_FROM = `FROM "user" u LEFT JOIN applications p ON p.user_id = u.id LEFT JOIN alumni l ON l.user_id = u.id`;

function memberWhere(sp: SP): Built {
  const b = builder();
  const q = one(sp.q);
  if (q) b.add((n) => `(u.name ILIKE ${n} OR u.email ILIKE ${n} OR p.country ILIKE ${n} OR p.city ILIKE ${n} OR l.name ILIKE ${n})`, `%${q}%`);
  const st = one(sp.status) ?? "pending";
  if (["pending", "approved", "rejected"].includes(st)) b.add((n) => `u.status = ${n}`, st);
  const role = one(sp.role);
  if (role === "admin" || role === "member") b.add((n) => `u.role = ${n}`, role);
  const method = one(sp.method);
  if (method === "google") b.conds.push(`EXISTS (SELECT 1 FROM account x WHERE x."userId" = u.id AND x."providerId" = 'google')`);
  if (method === "email") b.conds.push(`EXISTS (SELECT 1 FROM account x WHERE x."userId" = u.id AND x."providerId" = 'credential')`);
  const applied = one(sp.applied);
  if (applied === "yes") b.conds.push("p.user_id IS NOT NULL");
  if (applied === "no") b.conds.push("p.user_id IS NULL");
  const lk = one(sp.link);
  if (lk === "linked") b.conds.push("l.id IS NOT NULL");
  if (lk === "unlinked") b.conds.push("l.id IS NULL");
  return b.done();
}

export async function listMembers(sp: SP, page?: { size: number; offset: number }) {
  const { where, args } = memberWhere(sp);
  const o = ordering(sp, MEMBER_SORTS, "joined", "desc");
  const total = Number((await getPool().query(`SELECT count(*) ${MEMBER_FROM} ${where}`, args)).rows[0].count);
  const lim = page ? ` LIMIT ${page.size} OFFSET ${page.offset}` : "";
  const rows = (await getPool().query(
    `SELECT u.id, u.name, u.email, u.role, u.status, u."createdAt",
            (SELECT array_agg(x."providerId") FROM account x WHERE x."userId" = u.id) AS providers,
            p.batch, p.school, p.country, p.city, p.profession, p.employer, p.field, p.note,
            l.id AS linked_id, l.name AS linked_name
     ${MEMBER_FROM} ${where} ORDER BY ${o.sql}${lim}`, args)).rows;
  return { rows, total, sort: o.sort, dir: o.dir };
}

/* ───────────── News / Events / Opportunities ───────────── */

export const NEWS_SORTS = { date: "n.date", title: "n.title", category: "n.category" };
export const EVENT_SORTS = { date: "e.date", title: "e.title", kind: "e.kind" };
export const JOB_SORTS = { id: "j.id", title: "j.title", type: "j.type", deadline: "j.deadline" };

export async function listSimple(kind: "news" | "events" | "jobs", sp: SP, page?: { size: number; offset: number }) {
  const cfg = {
    news: { t: "news n", alias: "n", sorts: NEWS_SORTS, def: "date", dir: "desc" as const, cols: ["n.title", "n.excerpt", "n.category"], filt: "category" },
    events: { t: "events e", alias: "e", sorts: EVENT_SORTS, def: "date", dir: "desc" as const, cols: ["e.title", "e.location", "e.blurb"], filt: "kind" },
    jobs: { t: "jobs j", alias: "j", sorts: JOB_SORTS, def: "id", dir: "desc" as const, cols: ["j.title", "j.company", "j.location", "j.posted_by"], filt: "type" },
  }[kind];
  const b = builder();
  const q = one(sp.q);
  if (q) b.add((n) => `(${cfg.cols.map((c) => `${c} ILIKE ${n}`).join(" OR ")})`, `%${q}%`);
  const f = one(sp.type);
  if (f) b.add((n) => `${cfg.alias}.${cfg.filt} = ${n}`, f);
  const when = one(sp.when);
  if (kind === "events" && when === "upcoming") b.conds.push("e.date >= CURRENT_DATE");
  if (kind === "events" && when === "past") b.conds.push("e.date < CURRENT_DATE");
  if (kind === "jobs" && when === "open") b.conds.push("(j.deadline IS NULL OR j.deadline >= CURRENT_DATE)");
  if (kind === "jobs" && when === "closed") b.conds.push("j.deadline < CURRENT_DATE");
  const { where, args } = b.done();
  const o = ordering(sp, cfg.sorts, cfg.def, cfg.dir);
  const total = Number((await getPool().query(`SELECT count(*) FROM ${cfg.t} ${where}`, args)).rows[0].count);
  const lim = page ? ` LIMIT ${page.size} OFFSET ${page.offset}` : "";
  const rows = (await getPool().query(
    `SELECT ${cfg.alias}.*, to_char(${cfg.alias}.${kind === "jobs" ? "deadline" : "date"}, 'DD Mon YYYY') AS d FROM ${cfg.t} ${where} ORDER BY ${o.sql}${lim}`, args)).rows;
  const types = (await getPool().query(`SELECT DISTINCT ${cfg.alias}.${cfg.filt} AS v FROM ${cfg.t} ORDER BY 1`)).rows.map((r) => r.v as string);
  return { rows, total, types, sort: o.sort, dir: o.dir };
}
