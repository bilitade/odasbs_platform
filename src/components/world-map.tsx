import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { cityCoords } from "@/lib/cities";
import type { Alumnus } from "@/lib/seed";

const W = 960, H = 480;

// Server-rendered SVG: no client JavaScript needed.
export function WorldMap({ alumni }: { alumni: Alumnus[] }) {
  const topo = world as unknown as Topology;
  const countries = feature(topo, topo.objects.countries as never) as unknown as GeoJSON.FeatureCollection;
  const projection = geoNaturalEarth1().fitSize([W, H], { type: "Sphere" } as never);
  const path = geoPath(projection);

  const byCity = new Map<string, { n: number; coords: [number, number] }>();
  for (const a of alumni) {
    const c = cityCoords[a.city];
    if (!c) continue;
    const cur = byCity.get(a.city);
    byCity.set(a.city, { n: (cur?.n ?? 0) + 1, coords: c });
  }

  return (
    <svg viewBox={`0 12 ${W} ${H - 70}`} className="h-auto w-full" role="img" aria-label="Map of alumni locations">
      {countries.features.map((f, i) => (
        <path key={i} d={path(f) ?? ""} fill="#dfeae4" stroke="#fff" strokeWidth={0.6} />
      ))}
      {[...byCity.entries()].map(([city, { n, coords }]) => {
        const [x, y] = projection(coords)!;
        const r = 4 + Math.sqrt(n) * 3;
        return (
          <g key={city}>
            <circle cx={x} cy={y} r={r + 4} fill="#0b4530" opacity={0.15} />
            <circle cx={x} cy={y} r={r} fill={city === "Addis Ababa" ? "#c0342c" : "#0f5a3a"} stroke="#fff" strokeWidth={1.5}>
              <title>{`${city}: ${n} alumni`}</title>
            </circle>
          </g>
        );
      })}
    </svg>
  );
}
