// Shared helpers for admin tables: query-string handling, pagination, sorting, CSV.
export type SP = Record<string, string | string[] | undefined>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export const PAGE_SIZES = [25, 50, 100] as const;

export function paging(sp: SP) {
  const s = Number(one(sp.size));
  const size = (PAGE_SIZES as readonly number[]).includes(s) ? s : 25;
  const page = Math.max(1, parseInt(one(sp.page) ?? "1", 10) || 1);
  return { page, size, offset: (page - 1) * size };
}

// Whitelisted ORDER BY: user input only ever picks a key, never becomes SQL.
export function ordering(sp: SP, map: Record<string, string>, def: string, defDir: "asc" | "desc" = "asc") {
  const sort = one(sp.sort) && map[one(sp.sort)!] ? one(sp.sort)! : def;
  const dir = (one(sp.dir) ?? defDir) === "desc" ? "desc" : "asc";
  return { sort, dir, sql: `${map[sort]} ${dir.toUpperCase()}, 1 ASC` as string };
}

// Build a link that keeps the current filters. Changing anything but the page resets to page 1.
export function link(base: string, sp: SP, patch: Record<string, string | number | undefined>) {
  const p = new URLSearchParams();
  const merged: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(sp)) merged[k] = one(v);
  const keepsPage = "page" in patch;
  for (const [k, v] of Object.entries(patch)) merged[k] = v === undefined || v === "" ? undefined : String(v);
  if (!keepsPage) delete merged.page;
  for (const [k, v] of Object.entries(merged)) if (v && !["msg", "e"].includes(k)) p.set(k, v);
  const qs = p.toString();
  return qs ? `${base}?${qs}` : base;
}

const risky = /^[=+\-@\t\r]/;
// CSV cells beginning with = + - @ are prefixed so spreadsheets never run them as formulas.
const cell = (v: unknown) => {
  if (v === null || v === undefined) return "";
  let s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
  if (risky.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export function toCsv(headers: string[], rows: unknown[][]) {
  return "\uFEFF" + [headers, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
