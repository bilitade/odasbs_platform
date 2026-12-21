import type { Metadata } from "next";
import Link from "next/link";
import { getAlumni } from "@/lib/db";
import { PageHead } from "@/components/chrome";
import { MapExplorer, type MapPerson } from "@/components/map-explorer";

export const metadata: Metadata = { title: "Alumni map" };
export const dynamic = "force-dynamic";

export default async function MapPage() {
  const alumni = await getAlumni();
  const people: MapPerson[] = alumni.map((a) => ({
    id: a.id, name: a.name, city: a.city, country: a.country, field: a.field,
    batch: a.batch, profession: a.profession, employer: a.employer, mentor: a.mentor,
  }));

  return (
    <>
      <PageHead eyebrow="Map" title="Alumni around the world" sub="Zoom in, pick a country and meet the graduates who live there. Everyone shown here chose to be visible." />
      <div className="wrap py-8 md:py-12">
        <MapExplorer people={people} />
        <div className="mt-10 flex flex-col gap-4 rounded-[10px] bg-odaa-50 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="t-h3 text-odaa-900">Not on the map yet?</h2>
            <p className="mt-1 text-sm text-muted">Register and tick the visibility option. You can change your mind at any time.</p>
          </div>
          <Link href="/join" className="btn btn-primary">Put me on the map</Link>
        </div>
      </div>
    </>
  );
}
