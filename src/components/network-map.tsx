"use client";

import { useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { cityCoords, hub } from "@/lib/cities";
import { Bloom, type BloomPerson } from "./bloom";

const W = 1000, H = 470, VIEW_Y = 8, VIEW_H = H - 38;
const HOME = "Addis Ababa";

const topo = world as unknown as Topology;
const land = feature(topo, topo.objects.countries as never) as unknown as GeoJSON.FeatureCollection;
const projection = geoNaturalEarth1().fitSize([W, H + 20], { type: "Sphere" } as never);
const path = geoPath(projection);
const landPaths = land.features.map((f) => path(f) ?? "");

export type NetworkPerson = BloomPerson & { city: string; country: string };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// Light visualization of the alumni network. Click a city to see its people as a ring of avatars.
export function NetworkMap({ people }: { people: NetworkPerson[] }) {
  const [selected, setSelected] = useState<string | null>(null);

  const cities = useMemo(() => {
    const m = new Map<string, { city: string; country: string; people: NetworkPerson[]; xy: [number, number]; coords: [number, number] }>();
    for (const p of people) {
      const key = hub(p.city);
      const coords = cityCoords[key];
      if (!coords) continue;
      const cur = m.get(key) ?? { city: key, country: p.country, people: [], xy: projection(coords)! as [number, number], coords };
      cur.people.push(p);
      m.set(key, cur);
    }
    return [...m.values()];
  }, [people]);

  const home = cityCoords[HOME];
  const sel = cities.find((c) => c.city === selected) ?? null;
  const toggle = (city: string) => setSelected((s) => (s === city ? null : city));

  // Keep the avatar ring inside the frame when the city sits near an edge.
  const ringCenter = sel
    ? { x: clamp(sel.xy[0], 70, W - 70), y: clamp(sel.xy[1], VIEW_Y + 70, VIEW_Y + VIEW_H - 70) }
    : null;

  return (
    <figure>
      <svg
        viewBox={`0 ${VIEW_Y} ${W} ${VIEW_H}`}
        className="block h-auto w-full"
        role="group"
        aria-label="Network of ODASBS alumni. Select a city to see who lives there."
        onClick={() => setSelected(null)}
      >
        {landPaths.map((d, i) => (
          <path key={i} d={d} fill="#e9f0ec" stroke="#ffffff" strokeWidth={0.6} />
        ))}

        {cities.filter((c) => c.city !== HOME).map((c) => (
          <path
            key={c.city}
            d={path({ type: "LineString", coordinates: [home, c.coords] } as never) ?? ""}
            fill="none" stroke="#15734a" strokeWidth={1.1} strokeDasharray="3 5" className="map-arc"
            strokeOpacity={selected ? (selected === c.city || selected === HOME ? 0.55 : 0.1) : 0.32}
          />
        ))}

        {cities.map((c) => {
          const [x, y] = c.xy;
          const r = 4.5 + Math.sqrt(c.people.length) * 2.8;
          const isHome = c.city === HOME;
          const isSel = selected === c.city;
          return (
            <g
              key={c.city}
              role="button"
              tabIndex={0}
              aria-pressed={isSel}
              aria-label={`${c.city}, ${c.country}: ${c.people.length} alumni`}
              className="cursor-pointer outline-none [&:focus-visible>circle:last-child]:stroke-oro-gold"
              onClick={(e) => { e.stopPropagation(); toggle(c.city); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(c.city); } else if (e.key === "Escape") setSelected(null); }}
            >
              <circle cx={x} cy={y} r={Math.max(r * 2.3, 14)} fill={isHome ? "#c0342c" : "#15734a"} opacity={isSel ? 0.22 : 0.12} />
              {isHome && <circle cx={x} cy={y} r={r} fill="none" stroke="#c0342c" strokeWidth={1.5} className="map-pulse" />}
              <circle cx={x} cy={y} r={r} fill={isHome ? "#c0342c" : "#0f5a3a"} stroke={isSel ? "#d9a21f" : "#ffffff"} strokeWidth={isSel ? 2.6 : 1.6} />
            </g>
          );
        })}

        {sel && ringCenter && (
          <g key={sel.city}>
            {(ringCenter.x !== sel.xy[0] || ringCenter.y !== sel.xy[1]) && (
              <line x1={sel.xy[0]} y1={sel.xy[1]} x2={ringCenter.x} y2={ringCenter.y} stroke="#15734a" strokeOpacity={0.3} strokeDasharray="2 3" />
            )}
            <Bloom x={ringCenter.x} y={ringCenter.y} people={sel.people} city={sel.city} />
          </g>
        )}
      </svg>

      <figcaption className="mt-4 min-h-6 text-sm" aria-live="polite">
        {sel ? (
          <span>
            <b className="text-odaa-900">{sel.city}</b>, {sel.country} · <span className="text-muted">{sel.people.length} {sel.people.length === 1 ? "alumnus" : "alumni"}</span>
          </span>
        ) : (
          <span className="text-muted">Select a city to meet the people there.</span>
        )}
      </figcaption>
    </figure>
  );
}
