import type { Metadata } from "next";
import Link from "next/link";
import { getJobs } from "@/lib/db";
import { PageHead } from "@/components/chrome";

export const metadata: Metadata = { title: "Careers" };
export const dynamic = "force-dynamic";

export default async function Jobs() {
  const jobs = await getJobs();
  return (
    <>
      <PageHead eyebrow="Careers" title="Opportunities from the family" sub="Roles, internships and programmes shared by alumni who want to hire ODASBS graduates." />
      <div className="wrap py-10 md:py-16">
        <ul className="divide-y divide-line border-y border-line">
          {jobs.map((j) => (
            <li key={j.id} className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="t-h3 text-odaa-900">{j.title}</h2>
                <p className="mt-1 text-sm text-muted">{j.company} · {j.location}</p>
                <p className="mt-1 text-xs text-muted">Shared by {j.posted_by}</p>
              </div>
              <span className="badge self-start sm:self-center">{j.type}</span>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-muted">
          Hiring? <Link href="/join" className="link-u">Join the network</Link> to post an opportunity.
        </p>
      </div>
    </>
  );
}
