import Link from "next/link";
import { Empty, Flash, ListHead } from "@/components/admin-ui";
import { getPool } from "@/lib/pool";

export const metadata = { title: "News" };

export default async function NewsAdmin({ searchParams }: PageProps<"/admin/news">) {
  const { msg } = await searchParams;
  const rows = (await getPool().query(`SELECT id, slug, title, category, to_char(date,'DD Mon YYYY') AS d FROM news ORDER BY date DESC, id DESC`)).rows;
  return (
    <>
      <ListHead title="News" sub="Articles appear on the News page and the home page straight away." href="/admin/news/new" cta="Write an article" />
      <Flash msg={msg} />
      {rows.length === 0 ? <Empty>No articles yet.</Empty> : (
        <ul className="panel divide-y divide-line">
          {rows.map((n) => (
            <li key={n.id}>
              <Link href={`/admin/news/${n.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 hover:bg-odaa-50">
                <span className="font-bold text-odaa-900">{n.title}</span>
                <span className="flex items-center gap-3 text-sm text-muted"><span className="badge">{n.category}</span>{n.d}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
