import { SimpleAdminList } from "@/components/simple-admin-list";

export const metadata = { title: "News" };

export default async function NewsAdmin({ searchParams }: PageProps<"/admin/news">) {
  return SimpleAdminList({
    sp: await searchParams,
    cfg: {
      kind: "news", base: "/admin/news", exportKind: "news", title: "News", cta: "Write an article", typeLabel: "Category",
      sub: "Articles appear on the News page and the home page straight away.", dateLabel: "Date", dateSort: "date",
      cols: [
        { head: "Category", sort: "category", cell: (r) => <span className="badge">{r.category}</span> },
        { head: "Date", sort: "date", cell: (r) => <span className="text-muted">{r.d}</span> },
      ],
      primary: (r) => r.excerpt,
    },
  });
}
