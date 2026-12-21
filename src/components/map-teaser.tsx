import Link from "next/link";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { cityCoords } from "@/lib/cities";

const W = 1000, H = 500;

// Static, server-rendered preview of the map. The full interactive version lives at /map.
export function MapTeaser({ cities }: { cities: { city: string; n: number }[] }) {
  const topo = world as unknown as Topology;
  const land = feature(topo, topo.objects.countries as never) as unknown as GeoJSON.FeatureCollection;
  const projection = geoNaturalEarth1().fitSize([W, H], { type: "Sphere" } as never);
  const path = geoPath(projection);
  const home = cityCoords["Addis Ababa"];

  return (
    <Link href="/map" aria-label="Open the interactive alumni map" className="group relative block overflow-hidden rounded-[10px] bg-odaa-900">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
        <defs>
          <radialGradient id="t-ocean" cx="50%" cy="45%" r="75%">
            <stop offset="0%" stopColor="#0f4a34" />
            <stop offset="100%" stopColor="#06231a" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#t-ocean)" />
        {land.features.map((f, i) => (
          <path key={i} d={path(f) ?? ""} fill="#17543d" stroke="#0a3626" strokeWidth={0.5} />
        ))}
        {cities.filter((c) => c.city !== "Addis Ababa" && cityCoords[c.city]).map((c) => (
          <path key={c.city} d={path({ type: "LineString", coordinates: [home, cityCoords[c.city]] } as never) ?? ""} fill="none" stroke="#d9a21f" strokeOpacity={0.45} strokeDasharray="3 5" />
        ))}
        {cities.filter((c) => cityCoords[c.city]).map((c) => {
          const [x, y] = projection(cityCoords[c.city])!;
          const r = 4 + Math.sqrt(c.n) * 3;
          const homeCity = c.city === "Addis Ababa";
          return (
            <g key={c.city}>
              <circle cx={x} cy={y} r={r * 2.2} fill={homeCity ? "#c0342c" : "#d9a21f"} opacity={0.25} />
              <circle cx={x} cy={y} r={r} fill={homeCity ? "#c0342c" : "#e8b33a"} stroke="#06231a" strokeWidth={1.5} />
            </g>
          );
        })}
      </svg>
      <span className="absolute bottom-4 right-4 rounded-md bg-oro-gold px-4 py-2.5 text-sm font-bold text-odaa-900 transition group-hover:brightness-110">
        Explore the map →
      </span>
    </Link>
  );
}
