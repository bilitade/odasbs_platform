import { Pool } from "pg";

// One pool per server instance. Works with local Postgres and Neon (SSL on unless the host is local).
let pool: Pool | null = null;
export function getPool() {
  if (!pool) {
    const url = process.env.DATABASE_URL ?? "";
    const local = /localhost|127\.0\.0\.1|@db[:/]/.test(url);
    pool = new Pool({ connectionString: url || undefined, max: 5, ssl: local || !url ? false : { rejectUnauthorized: false } });
  }
  return pool;
}
