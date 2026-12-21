import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, adminEmails } from "./auth";
import { ensureSchema } from "./schema";
import { getPool } from "./pool";

export type Viewer = {
  id: string; name: string; email: string; role: "member" | "admin";
  status: "pending" | "approved" | "rejected"; emailVerified: boolean;
};

// The signed-in person, read fresh from the database on every request so that approvals, rejections and
// role changes take effect immediately (no stale session data).
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const h = await headers();
  if (!process.env.DATABASE_URL) return null;
  try {
    await ensureSchema();
    const s = await auth.api.getSession({ headers: h });
    if (!s) return null;
    const { rows } = await getPool().query(
      `SELECT id, name, email, role, status, "emailVerified" FROM "user" WHERE id = $1`, [s.user.id]);
    const u = rows[0];
    if (!u) return null;
    // Someone who later verified an admin address (e.g. linked Google) is promoted here.
    if (u.role !== "admin" && u.emailVerified && adminEmails.includes(String(u.email).toLowerCase())) {
      await getPool().query(`UPDATE "user" SET role = 'admin', status = 'approved' WHERE id = $1`, [u.id]);
      u.role = "admin"; u.status = "approved";
    }
    return u as Viewer;
  } catch (e) {
    console.error("getViewer failed", e);
    return null;
  }
});

export async function requireViewer(): Promise<Viewer> {
  const v = await getViewer();
  if (!v) redirect("/sign-in");
  return v;
}

export async function requireAdmin(): Promise<Viewer> {
  const v = await requireViewer();
  if (v.role !== "admin") redirect("/account");
  return v;
}
