import type { Metadata } from "next";
import Link from "next/link";
import { getJobs } from "@/lib/db";
import { PageHead } from "@/components/chrome";

export const metadata: Metadata = { title: "Opportunities" };
export const dynamic = "force-dynamic";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const fmt = (d: string | Date) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default async function Opportunities({ searchParams }: PageProps<"/opportunities">) {
  const sp = await searchParams;
  const all = await getJobs();
  const types = [...new Set(all.map((j) => j.type))].sort();
  const type = types.find((t) => t === one(sp.type));
  const today = new Date().toISOString().slice(0, 10);
  const closed = (j: (typeof all)[number]) => !!j.deadline && new Date(j.deadline).toISOString().slice(0, 10) < today;
  // Open opportunities first, closed ones sink to the bottom
  const list = all.filter((j) => !type || j.type === type).sort((a, b) => Number(closed(a)) - Number(closed(b)));

  return (
    <>
      <PageHead eyebrow="Opportunities" title="Opportunities from the family" sub="Jobs, scholarships, internships and programmes shared by alumni and the school, for ODASBS graduates." />
      <div className="wrap py-10 md:py-14">
        {types.length > 1 && (
          <nav aria-label="Filter by type" className="mb-8 flex flex-wrap gap-2">
            {[undefined, ...types].map((t) => (
              <Link
                key={t ?? "all"}
                href={t ? `/opportunities?type=${encodeURIComponent(t)}` : "/opportunities"}
                aria-current={t === type ? "page" : undefined}
                className={`rounded-full border px-4 py-1.5 text-sm font-bold ${t === type ? "border-brand bg-brand text-white" : "border-line text-ink/75 hover:border-odaa-600"}`}
              >
                {t ?? "All"}
              </Link>
            ))}
          </nav>
        )}

        {list.length === 0 ? (
          <p className="panel p-10 text-center text-muted">Nothing here right now. Check back soon.</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {list.map((j) => (
              <li key={j.id} className={`panel flex flex-col gap-4 p-5 sm:p-6 ${closed(j) ? "opacity-60" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <span className="badge">{j.type}</span>
                  {j.deadline && (
                    <span className={`text-xs font-bold ${closed(j) ? "text-muted" : "text-oro-red"}`}>
                      {closed(j) ? "Closed" : `Apply by ${fmt(j.deadline)}`}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="t-h3 text-odaa-900">{j.title}</h2>
                  <p className="mt-1 text-sm text-muted">{j.company} · {j.location}</p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
                  <p className="text-xs text-muted">Shared by {j.posted_by}</p>
                  {j.link && !closed(j) && (
                    <a href={j.link} target="_blank" rel="noopener noreferrer" className="link-u text-sm">Learn more and apply</a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-10 text-sm text-muted">
          Know of a job, scholarship or programme worth sharing? Pass it to the alumni committee and it will appear here.
        </p>
      </div>
    </>
  );
}
