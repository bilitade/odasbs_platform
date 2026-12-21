import type { Metadata } from "next";
import { AdminTabs } from "@/components/admin-tabs";
import { getPool } from "@/lib/pool";
import { requireAdmin } from "@/lib/viewer";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const v = await requireAdmin();
  const pending = Number((await getPool().query(`SELECT count(*) FROM "user" WHERE status = 'pending' AND role <> 'admin'`)).rows[0].count);
  return (
    <>
      <section className="border-b border-line bg-odaa-50">
        <div className="wrap pt-8">
          <p className="t-eyebrow">Admin</p>
          <h1 className="t-h2 mt-2 text-odaa-900">Alumni platform</h1>
          <p className="mt-1 text-sm text-muted">Signed in as {v.email}</p>
        </div>
        <div className="mt-4"><AdminTabs pending={pending} /></div>
      </section>
      <div className="wrap py-8 md:py-10">{children}</div>
    </>
  );
}
