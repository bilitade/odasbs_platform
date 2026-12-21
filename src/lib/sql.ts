import { Pool } from "pg";

// One pool per server instance. Works with local Postgres and Neon (use the pooled URL on Vercel).
let pool: Pool | null = null;
function getPool() {
  if (!pool) {
    const url = process.env.DATABASE_URL!;
    const local = /localhost|127\.0\.0\.1|@db[:/]/.test(url);
    pool = new Pool({ connectionString: url, max: 5, ssl: local ? false : { rejectUnauthorized: false } });
  }
  return pool;
}

// Tagged template: sql`SELECT * FROM t WHERE id = ${id}` -> parameterised query.
export async function sql(strings: TemplateStringsArray, ...values: unknown[]) {
  const text = strings.reduce((acc, s, i) => acc + s + (i < values.length ? `$${i + 1}` : ""), "");
  const res = await getPool().query(text, values);
  return res.rows;
}
