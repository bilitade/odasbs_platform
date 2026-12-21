"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { countryPoints, HOME_COORDS, HOME_COUNTRY } from "@/lib/cities";
import { Bloom, type BloomPerson } from "./bloom";

const W = 1000, H = 470, VIEW_Y = 8, VIEW_H = H - 38;
const HOME = HOME_COUNTRY;

const topo = world as unknown as Topology;
const land = feature(topo, topo.objects.countries as never) as unknown as GeoJSON.FeatureCollection;
const projection = geoNaturalEarth1().fitSize([W, H + 20], { type: "Sphere" } as never);
const path = geoPath(projection);
const landPaths = land.features.map((f) => path(f) ?? "");

export type NetworkPerson = BloomPerson & { city: string; country: string };

// Light visualization of the alumni network, one circle per country. Click one to see who lives there.
export function NetworkMap({ people }: { people: NetworkPerson[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // On narrow screens the map keeps a tappable size and scrolls sideways, starting centred on Africa.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  const cities = useMemo(
    () =>
      countryPoints(people).map((g) => ({
        city: g.country, country: g.country, people: g.people, coords: g.coords,
        xy: projection(g.coords)! as [number, number],
      })),
    [people],
  );

  const home = HOME_COORDS;
  const sel = cities.find((c) => c.city === selected) ?? null;
  const toggle = (city: string) => setSelected((s) => (s === city ? null : city));

  return (
    <figure>
      <div ref={scroller} className="-mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] sm:mx-0 sm:overflow-visible sm:px-0">
      <svg
        viewBox={`0 ${VIEW_Y} ${W} ${VIEW_H}`}
        className="block h-auto w-full min-w-[680px] sm:min-w-0"
        role="group"
        aria-label="Network of ODASBS alumni. Select a country to see who lives there."
        onClick={() => setSelected(null)}
      >
        {landPaths.map((d, i) => (
          <path key={i} d={d} fill="var(--map-land)" stroke="var(--surface)" strokeWidth={0.6} />
        ))}

        {cities.filter((c) => c.city !== HOME).map((c) => (
          <path
            key={c.city}
            d={path({ type: "LineString", coordinates: [home, c.coords] } as never) ?? ""}
            fill="none" stroke="var(--marker)" strokeWidth={1.1} strokeDasharray="3 5" className="map-arc"
            strokeOpacity={selected ? (selected === c.city || selected === HOME ? 0.55 : 0.1) : 0.32}
          />
        ))}

        {cities.map((c) => {
          const [x, y] = c.xy;
          const r = 3.6 + Math.sqrt(c.people.length) * 1.7;
          const isHome = c.city === HOME;
          const isSel = selected === c.city;
          return (
            <g
              key={c.city}
              role="button"
              tabIndex={0}
              aria-pressed={isSel}
              aria-label={`${c.country}: ${c.people.length} alumni`}
              className="cursor-pointer outline-none [&:focus-visible>circle:last-child]:stroke-oro-gold"
              onClick={(e) => { e.stopPropagation(); toggle(c.city); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(c.city); } else if (e.key === "Escape") setSelected(null); }}
            >
              <circle cx={x} cy={y} r={Math.max(r + 8, 14)} fill="transparent" />
              <circle cx={x} cy={y} r={Math.max(r * 1.8, 9)} fill={isHome ? "#c0342c" : "var(--marker)"} opacity={isSel ? 0.2 : 0.1} />
              {isHome && <circle cx={x} cy={y} r={r} fill="none" stroke="#c0342c" strokeWidth={1.5} className="map-pulse" />}
              <circle cx={x} cy={y} r={r} fill={isHome ? "#c0342c" : "var(--marker-deep)"} stroke={isSel ? "#d9a21f" : "var(--surface)"} strokeWidth={isSel ? 2.2 : 1.3} />
            </g>
          );
        })}

        {sel && (
          <Bloom
            key={sel.city}
            x={sel.xy[0]} y={sel.xy[1]} people={sel.people} city={sel.city}
            nodeR={3.6 + Math.sqrt(sel.people.length) * 1.7}
            bounds={[0, W]} below={sel.xy[1] < VIEW_Y + 70}
          />
        )}
      </svg>
      </div>

      <figcaption className="mt-4 min-h-6 text-sm" aria-live="polite">
        {sel ? (
          <span>
            <b className="text-odaa-900">{sel.country}</b> · <span className="text-muted">{sel.people.length} {sel.people.length === 1 ? "alumnus" : "alumni"}</span>
          </span>
        ) : (
          <span className="text-muted">Select a country to meet the people there.</span>
        )}
      </figcaption>
    </figure>
  );
}
