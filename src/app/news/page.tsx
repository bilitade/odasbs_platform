import type { Metadata } from "next";
import Link from "next/link";
import { getNews } from "@/lib/db";
import { PageHead } from "@/components/chrome";

export const metadata: Metadata = { title: "News" };
export const dynamic = "force-dynamic";

export default async function News() {
  const items = await getNews();
  const [lead, ...rest] = items;
  const fmt = (d: string | Date) => new Date(d).toLocaleDateString("en", { dateStyle: "long", timeZone: "UTC" });

  return (
    <>
      <PageHead eyebrow="News" title="From the network" sub="Announcements, stories and updates from ODASBS alumni and the school." />
      <div className="wrap py-5 md:py-8">
        {lead && (
          <Link href={`/news/${lead.slug}`} className="group block border-b border-line pb-5">
            <span className="badge">{lead.category}</span>
            <h2 className="t-h2 mt-2.5 max-w-3xl text-odaa-900 group-hover:text-odaa-600">{lead.title}</h2>
            <p className="t-lead mt-2 max-w-2xl">{lead.excerpt}</p>
            <p className="mt-2 text-xs text-muted">{fmt(lead.date)}</p>
          </Link>
        )}
        <ul className="divide-y divide-line">
          {rest.map((n) => (
            <li key={n.id}>
              <Link href={`/news/${n.slug}`} className="group grid gap-1 py-4 md:grid-cols-[8rem_1fr] md:gap-8">
                <p className="text-xs text-muted md:pt-0.5">{fmt(n.date)}</p>
                <div>
                  <span className="badge">{n.category}</span>
                  <h2 className="t-h3 mt-1.5 text-odaa-900 group-hover:text-odaa-600">{n.title}</h2>
                  <p className="mt-1 max-w-2xl text-sm text-muted">{n.excerpt}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
