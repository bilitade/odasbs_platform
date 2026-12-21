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
        <div className="wrap flex flex-wrap items-baseline justify-between gap-x-4 pt-4">
          <h1 className="text-base font-extrabold tracking-tight text-odaa-900">Admin <span className="font-medium text-muted">· Alumni platform</span></h1>
          <p className="max-w-full truncate text-xs text-muted">{v.email}</p>
        </div>
        <div className="mt-1"><AdminTabs pending={pending} /></div>
      </section>
      <div className="wrap py-5 md:py-6">{children}</div>
    </>
  );
}
