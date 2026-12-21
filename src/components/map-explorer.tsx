"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { cityCoords, countryPoints, HOME_COORDS, HOME_COUNTRY } from "@/lib/cities";
import { Avatar } from "./avatar";
import { Bloom } from "./bloom";

export type MapPerson = {
  id: number; name: string; city: string; country: string; field: string;
  batch: number; profession: string; employer: string; mentor: boolean;
};

const W = 1000, H = 500;
const HOME = HOME_COUNTRY;
const MAX_K = 10;

const topo = world as unknown as Topology;
const land = feature(topo, topo.objects.countries as never) as unknown as GeoJSON.FeatureCollection;
const projection = geoNaturalEarth1().fitSize([W, H], { type: "Sphere" } as never);
const pathGen = geoPath(projection);
const landPaths = land.features.map((f) => pathGen(f) ?? "");
const spherePath = pathGen({ type: "Sphere" } as never) ?? "";

type View = { k: number; x: number; y: number };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const constrain = (v: View): View => ({
  k: v.k,
  x: clamp(v.x, W - W * v.k, 0),
  y: clamp(v.y, H - H * v.k, 0),
});

export function MapExplorer({ people }: { people: MapPerson[] }) {
  const [q, setQ] = useState("");
  const [field, setField] = useState("");
  const [mentorOnly, setMentorOnly] = useState(false);
  const [arcs, setArcs] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const last = useRef<{ x: number; y: number; dist?: number } | null>(null);

  const fields = useMemo(() => [...new Set(people.map((p) => p.field))].sort(), [people]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return people.filter(
      (p) =>
        cityCoords[p.city] &&
        (!field || p.field === field) &&
        (!mentorOnly || p.mentor) &&
        (!s || [p.name, p.profession, p.employer, p.city, p.country].some((v) => v.toLowerCase().includes(s))),
    );
  }, [people, q, field, mentorOnly]);

  const cities = useMemo(
    () =>
      countryPoints(filtered).map((g) => ({
        city: g.country, country: g.country, people: g.people, coords: g.coords,
        xy: projection(g.coords)! as [number, number],
      })),
    [filtered],
  );

  const home = HOME_COORDS;
  const arcPaths = useMemo(
    () =>
      cities
        .filter((c) => c.city !== HOME)
        .map((c) => ({ city: c.city, d: pathGen({ type: "LineString", coordinates: [home, c.coords] } as never) ?? "" })),
    [cities, home],
  );

  const countries = cities.length;
  const cityCount = new Set(filtered.map((p) => p.city)).size;
  const sel = cities.find((c) => c.city === selected) ?? null;

  /* ── zoom / pan ── */
  const zoomAt = (factor: number, cx = W / 2, cy = H / 2) =>
    setView((v) => {
      const k = clamp(v.k * factor, 1, MAX_K);
      const f = k / v.k;
      return constrain({ k, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f });
    });

  const toSvg = (clientX: number, clientY: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * W, y: ((clientY - r.top) / r.height) * H };
  };

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 1) return;
      e.preventDefault();
      const p = toSvg(e.clientX, e.clientY);
      zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    last.current = { x: e.clientX, y: e.clientY };
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 2) {
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (last.current?.dist) {
        const mid = toSvg((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
        zoomAt(dist / last.current.dist, mid.x, mid.y);
      }
      last.current = { x: e.clientX, y: e.clientY, dist };
      return;
    }
    if (!last.current) return;
    const r = svgRef.current!.getBoundingClientRect();
    const dx = ((e.clientX - last.current.x) / r.width) * W;
    const dy = ((e.clientY - last.current.y) / r.height) * H;
    last.current = { x: e.clientX, y: e.clientY };
    setView((v) => constrain({ ...v, x: v.x + dx, y: v.y + dy }));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    last.current = null;
    if (pointers.current.size === 0) setDragging(false);
  };

  const focusCity = (city: string) => {
    const c = cities.find((x) => x.city === city);
    setSelected(city);
    if (!c) return;
    const k = 4;
    setView(constrain({ k, x: W / 2 - c.xy[0] * k, y: H / 2 - c.xy[1] * k }));
  };
  const reset = () => { setView({ k: 1, x: 0, y: 0 }); setSelected(null); };

  const onKey = (e: React.KeyboardEvent) => {
    const step = 60;
    if (e.key === "+" || e.key === "=") zoomAt(1.4);
    else if (e.key === "-") zoomAt(1 / 1.4);
    else if (e.key === "ArrowLeft") setView((v) => constrain({ ...v, x: v.x + step }));
    else if (e.key === "ArrowRight") setView((v) => constrain({ ...v, x: v.x - step }));
    else if (e.key === "ArrowUp") setView((v) => constrain({ ...v, y: v.y + step }));
    else if (e.key === "ArrowDown") setView((v) => constrain({ ...v, y: v.y - step }));
    else if (e.key === "Escape") reset();
    else return;
    e.preventDefault();
  };

  const inv = 1 / Math.pow(view.k, 0.62); // keeps markers readable while zooming

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
      <div>
        {/* Controls */}
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div>
            <label htmlFor="map-q" className="sr-only">Search the map</label>
            <input id="map-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, job, employer or city" className="field" />
          </div>
          <div>
            <label htmlFor="map-field" className="sr-only">Field</label>
            <select id="map-field" value={field} onChange={(e) => setField(e.target.value)} className="field">
              <option value="">All fields</option>
              {fields.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <label className="flex min-h-11 items-center gap-2.5 text-sm font-semibold">
            <input type="checkbox" checked={mentorOnly} onChange={(e) => setMentorOnly(e.target.checked)} className="h-5 w-5 accent-odaa-700" />
            Mentors
          </label>
        </div>

        {/* Map */}
        <div className="relative overflow-hidden rounded-[10px] border border-line bg-surface">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            role="application"
            aria-label="Interactive map of alumni. Use plus and minus to zoom and arrow keys to pan."
            tabIndex={0}
            onKeyDown={onKey}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={(e) => { const p = toSvg(e.clientX, e.clientY); zoomAt(2, p.x, p.y); }}
            className={`block h-auto w-full touch-none select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
          >
            <defs>
              <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>
            <rect width={W} height={H} fill="var(--surface)" />
            <g
              style={{
                transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
                transformOrigin: "0 0",
                transition: dragging ? "none" : "transform .5s cubic-bezier(.2,.7,.2,1)",
              }}
            >
              <path d={spherePath} fill="var(--surface)" />
              {landPaths.map((d, i) => (
                <path key={i} d={d} fill="var(--map-land)" stroke="var(--surface)" strokeWidth={0.5 / view.k} vectorEffect="non-scaling-stroke" />
              ))}

              {arcs && arcPaths.map((a) => (
                <path
                  key={a.city}
                  d={a.d}
                  fill="none"
                  stroke="var(--marker)"
                  strokeOpacity={selected && selected !== a.city ? 0.08 : 0.35}
                  strokeWidth={1.1}
                  strokeDasharray="3 5"
                  vectorEffect="non-scaling-stroke"
                  className="map-arc"
                />
              ))}

              {cities.map((c) => {
                const isHome = c.city === HOME;
                const isSel = selected === c.city;
                const r = (4 + Math.sqrt(c.people.length) * 1.9) * inv;
                return (
                  <g
                    key={c.city}
                    transform={`translate(${c.xy[0]} ${c.xy[1]})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${c.country}: ${c.people.length} alumni`}
                    aria-pressed={isSel}
                    className="cursor-pointer outline-none"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => (isSel ? setSelected(null) : focusCity(c.city))}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); isSel ? setSelected(null) : focusCity(c.city); } }}
                  >
                    <circle r={Math.max(r + 8 * inv, 12 * inv)} fill="transparent" />
                    <circle r={r * 1.8} fill={isHome ? "#c0342c" : "var(--marker)"} opacity={isSel ? 0.22 : 0.12} />
                    {isHome && <circle r={r} fill="none" stroke="#e5524a" strokeWidth={1.5} className="map-pulse" />}
                    <circle r={r} fill={isHome ? "#c0342c" : "var(--marker-deep)"} stroke={isSel ? "#d9a21f" : "var(--surface)"} strokeWidth={(isSel ? 3 : 1.5) * inv} />
                    {(c.people.length > 1 || r > 7) && (
                      <text textAnchor="middle" dy="0.35em" fontSize={Math.max(r * 0.95, 6)} fontWeight={800} fill="#ffffff" className="pointer-events-none">
                        {c.people.length}
                      </text>
                    )}
                    {(view.k > 2.4 || isSel) && (
                      <text y={-r - 5 * inv} textAnchor="middle" fontSize={11 * inv} fontWeight={700} fill="var(--ink)" stroke="var(--surface)" strokeWidth={3 * inv} paintOrder="stroke" className="pointer-events-none">
                        {c.city}
                      </text>
                    )}
                  </g>
                );
              })}
              {sel && (
                <g key={sel.city}>
                  <Bloom x={sel.xy[0]} y={sel.xy[1]} people={sel.people} s={inv} city={sel.city} nodeR={(4 + Math.sqrt(sel.people.length) * 1.9) * inv} />
                </g>
              )}
            </g>
          </svg>

          {/* Zoom controls */}
          <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-md border border-line bg-surface/90 backdrop-blur">
            <button type="button" aria-label="Zoom in" onClick={() => zoomAt(1.6)} className="h-10 w-10 text-lg font-bold text-odaa-900 hover:bg-odaa-50">+</button>
            <button type="button" aria-label="Zoom out" onClick={() => zoomAt(1 / 1.6)} className="h-10 w-10 border-y border-line text-lg font-bold text-odaa-900 hover:bg-odaa-50">−</button>
            <button type="button" aria-label="Reset view" onClick={reset} className="h-10 w-10 text-xs font-bold text-odaa-900 hover:bg-odaa-50">⌂</button>
          </div>

          {/* Legend + toggle */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2 text-xs text-muted">
            <span className="rounded-md border border-line bg-surface/90 px-3 py-2 backdrop-blur">
              <b className="text-ink">{filtered.length}</b> alumni · <b className="text-ink">{cityCount}</b> cities · <b className="text-ink">{countries}</b> countries
            </span>
            <button type="button" onClick={() => setArcs((v) => !v)} aria-pressed={arcs} className="pointer-events-auto rounded-md border border-line bg-surface/90 px-3 py-2 font-semibold backdrop-blur hover:text-odaa-800">
              Connections {arcs ? "on" : "off"}
            </button>
          </div>
          {filtered.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-surface/80 text-ink">
              <p className="font-bold">No alumni match your search</p>
            </div>
          )}
        </div>
        <p className="mt-3 text-xs text-muted">
          Scroll or pinch to zoom, drag to pan, click a country. Only alumni who gave their consent appear here.
        </p>
      </div>

      {/* Side panel */}
      <aside aria-live="polite" className="lg:max-h-[34rem] lg:overflow-y-auto">
        {sel ? (
          <div>
            <button type="button" onClick={reset} className="link-u text-sm">All countries</button>
            <h2 className="t-h3 mt-3 text-odaa-900">{sel.city}</h2>
            <p className="text-sm text-muted">{sel.people.length} {sel.people.length === 1 ? "alumnus" : "alumni"}</p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {sel.people.map((p) => (
                <li key={p.id}>
                  <Link href={`/directory/${p.id}`} className="group flex items-center gap-3 py-3">
                    <Avatar name={p.name} size={44} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-odaa-900 group-hover:text-odaa-600">{p.name}</span>
                      <span className="block truncate text-sm text-muted">{p.profession}, {p.employer}</span>
                      <span className="block text-xs text-muted">{p.city} · Class of {p.batch}{p.mentor ? " · Mentor" : ""}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div>
            <h2 className="t-h3 text-odaa-900">Where we are</h2>
            <p className="mt-1 text-sm text-muted">Select a country to meet the alumni there.</p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {cities.map((c) => (
                <li key={c.city}>
                  <button type="button" onClick={() => focusCity(c.city)} className="flex min-h-12 w-full items-center justify-between gap-3 py-2.5 text-left hover:text-odaa-600">
                    <span>
                      <span className="block font-bold">{c.city}</span>
                      <span className="block text-xs text-muted">{new Set(c.people.map((p) => p.city)).size} {new Set(c.people.map((p) => p.city)).size === 1 ? "city" : "cities"}</span>
                    </span>
                    <span className="badge">{c.people.length}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
