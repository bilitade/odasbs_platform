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
    <article className="wrap max-w-3xl py-10 md:py-16">
      <Link href="/news" className="link-u text-sm">All news</Link>
      <header className="mt-8">
        <span className="badge">{n.category}</span>
        <h1 className="t-h1 mt-4 text-odaa-900">{n.title}</h1>
        <p className="mt-4 text-sm text-muted">{new Date(n.date).toLocaleDateString("en", { dateStyle: "long", timeZone: "UTC" })}</p>
      </header>
      <div className="mt-8 space-y-5 text-lg leading-relaxed">
        {n.body.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </article>
  );
}
