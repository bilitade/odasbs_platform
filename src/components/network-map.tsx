import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { cityCoords } from "@/lib/cities";

const W = 1000, H = 470;
const HOME = "Addis Ababa";

// Light, static visualization of the alumni network: members as nodes, linked to the home hub.
export function NetworkMap({ cities }: { cities: { city: string; n: number }[] }) {
  const topo = world as unknown as Topology;
  const land = feature(topo, topo.objects.countries as never) as unknown as GeoJSON.FeatureCollection;
  const projection = geoNaturalEarth1().fitSize([W, H + 20], { type: "Sphere" } as never);
  const path = geoPath(projection);
  const home = cityCoords[HOME];
  const nodes = cities.filter((c) => cityCoords[c.city]);

  return (
    <figure>
      <svg viewBox={`0 8 ${W} ${H - 38}`} className="block h-auto w-full" role="img" aria-label="Network of ODASBS alumni connected across the world">
        {land.features.map((f, i) => (
          <path key={i} d={path(f) ?? ""} fill="#e9f0ec" stroke="#ffffff" strokeWidth={0.6} />
        ))}

        {nodes.filter((c) => c.city !== HOME).map((c) => (
          <path
            key={c.city}
            d={path({ type: "LineString", coordinates: [home, cityCoords[c.city]] } as never) ?? ""}
            fill="none" stroke="#15734a" strokeOpacity={0.32} strokeWidth={1.1} strokeDasharray="3 5" className="map-arc"
          />
        ))}

        {nodes.map((c) => {
          const [x, y] = projection(cityCoords[c.city])!;
          const r = 4.5 + Math.sqrt(c.n) * 2.8;
          const isHome = c.city === HOME;
          return (
            <g key={c.city}>
              <title>{`${c.city}: ${c.n} alumni`}</title>
              <circle cx={x} cy={y} r={r * 2.3} fill={isHome ? "#c0342c" : "#15734a"} opacity={0.12} />
              {isHome && <circle cx={x} cy={y} r={r} fill="none" stroke="#c0342c" strokeWidth={1.5} className="map-pulse" />}
              <circle cx={x} cy={y} r={r} fill={isHome ? "#c0342c" : "#0f5a3a"} stroke="#ffffff" strokeWidth={1.6} />
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
        <span className="flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-full bg-oro-red" /> Addis Ababa, where it began</span>
        <span className="flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-full bg-odaa-700" /> Cities where alumni live (larger means more)</span>
      </figcaption>
    </figure>
  );
}
