import { getPool } from "./pool";
import { ensureSchema } from "./schema";

// Tagged template: sql`SELECT * FROM t WHERE id = ${id}` -> parameterised query.
export async function sql(strings: TemplateStringsArray, ...values: unknown[]) {
  await ensureSchema();
  const text = strings.reduce((acc, s, i) => acc + s + (i < values.length ? `$${i + 1}` : ""), "");
  const res = await getPool().query(text, values);
  return res.rows;
}
