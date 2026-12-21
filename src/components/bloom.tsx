"use client";

import Link from "next/link";
import { useState } from "react";

export type BloomPerson = { id: number; name: string; profession: string };

const tones: [string, string][] = [
  ["#0b4530", "#ffffff"],
  ["#15734a", "#ffffff"],
  ["#d9a21f", "#072e20"],
  ["#e2ece6", "#0b4530"],
  ["#072e20", "#d9a21f"],
];
const toneFor = (name: string) => tones[[...name].reduce((h, c) => h + c.charCodeAt(0), 0) % tones.length];
const initials = (name: string) => name.split(" ").map((p) => p[0]).slice(0, 2).join("");

const MAX = 8;

// Ring of avatar circles drawn around a point in SVG space. `s` counters map zoom so circles keep their size.
export function Bloom({
  x, y, people, s = 1, city,
}: { x: number; y: number; people: BloomPerson[]; s?: number; city: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const extra = Math.max(0, people.length - MAX);
  const shown = extra ? people.slice(0, MAX - 1) : people;
  const slots = shown.length + (extra ? 1 : 0);
  const r = 16 * s;
  const ring = Math.max(30 * s, (slots * (r * 2 + 10 * s)) / (2 * Math.PI)) + (slots === 1 ? 6 * s : 0);

  const pos = (i: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / slots;
    return { px: x + Math.cos(a) * ring, py: y + Math.sin(a) * ring };
  };
  const hovered = shown.find((p) => p.id === hover);
  const hp = hovered ? pos(shown.indexOf(hovered)) : null;

  return (
    <g onPointerDown={(e) => e.stopPropagation()}>
      <circle cx={x} cy={y} r={ring} fill="none" stroke="#15734a" strokeOpacity={0.25} strokeWidth={1} strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
      {shown.map((p, i) => {
        const { px, py } = pos(i);
        const [bg, fg] = toneFor(p.name);
        return (
          <g key={p.id} transform={`translate(${px} ${py})`}>
            <g className="bloom-pop" style={{ animationDelay: `${i * 45}ms` }}>
              <Link href={`/directory/${p.id}`} aria-label={`${p.name}, ${p.profession}, ${city}`} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(p.id)} onBlur={() => setHover(null)}>
                <circle r={r + 3 * s} fill="#fff" />
                <circle r={r} fill={bg} />
                <text textAnchor="middle" dy="0.35em" fontSize={r * 0.78} fontWeight={800} fill={fg} className="pointer-events-none">
                  {initials(p.name)}
                </text>
              </Link>
            </g>
          </g>
        );
      })}
      {extra > 0 && (() => {
        const { px, py } = pos(slots - 1);
        return (
          <g transform={`translate(${px} ${py})`}>
            <g className="bloom-pop" style={{ animationDelay: `${(slots - 1) * 45}ms` }}>
              <Link href={`/directory?q=${encodeURIComponent(city)}`} aria-label={`${extra} more alumni in ${city}`}>
                <circle r={r + 3 * s} fill="#fff" />
                <circle r={r} fill="#f3f7f4" stroke="#15734a" strokeWidth={1.2 * s} />
                <text textAnchor="middle" dy="0.35em" fontSize={r * 0.72} fontWeight={800} fill="#0b4530" className="pointer-events-none">+{extra}</text>
              </Link>
            </g>
          </g>
        );
      })()}
      {hovered && hp && (
        <g transform={`translate(${hp.px} ${hp.py - r - 10 * s})`} className="pointer-events-none">
          <text textAnchor="middle" fontSize={12 * s} fontWeight={800} fill="#0d1f17" stroke="#fff" strokeWidth={4 * s} paintOrder="stroke">{hovered.name}</text>
          <text y={13 * s} textAnchor="middle" fontSize={10 * s} fontWeight={600} fill="#55645c" stroke="#fff" strokeWidth={3.5 * s} paintOrder="stroke">{hovered.profession}</text>
        </g>
      )}
    </g>
  );
}
