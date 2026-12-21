import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNewsItem } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const n = await getNewsItem(slug);
  return { title: n?.title ?? "News", description: n?.excerpt };
}

export default async function Article({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  const n = await getNewsItem(slug);
  if (!n) notFound();

  return (
    <article className="wrap max-w-3xl py-5 md:py-8">
      <Link href="/news" className="link-u text-[0.8125rem]">All news</Link>
      <header className="mt-4">
        <span className="badge">{n.category}</span>
        <h1 className="t-h1 mt-2.5 text-odaa-900">{n.title}</h1>
        <p className="mt-2 text-xs text-muted">{new Date(n.date).toLocaleDateString("en", { dateStyle: "long", timeZone: "UTC" })}</p>
      </header>
      <div className="mt-5 space-y-3.5 text-[1.0625rem] leading-relaxed">
        {n.body.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </article>
  );
}
