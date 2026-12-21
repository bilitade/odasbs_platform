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

const SHOW = 3;

// A small pill above a map point: up to three overlapping avatars and a "+N" for the rest.
// `s` counters map zoom so the pill keeps a constant on-screen size.
export function Bloom({
  x, y, people, city, nodeR = 8, s = 1, bounds, below = false,
}: {
  x: number; y: number; people: BloomPerson[]; city: string;
  nodeR?: number; s?: number; bounds?: [number, number]; below?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = people.slice(0, SHOW);
  const extra = people.length - shown.length;

  const ar = 17 * s;                 // avatar radius
  const step = ar * 1.55;            // ~22% overlap, like a face pile
  const pad = 9 * s;
  const pileW = ar * 2 + (shown.length - 1) * step;
  const chipW = extra > 0 ? (String(extra).length + 1) * 10 * s + 12 * s : 0;
  const w = pad * 2 + pileW + (extra > 0 ? 6 * s + chipW : 0);
  const h = ar * 2 + pad * 2;
  const gap = nodeR + 12 * s;

  // Centre the pill on the node, but keep it inside the frame.
  let cx = x;
  if (bounds) cx = Math.min(bounds[1] - w / 2 - 4, Math.max(bounds[0] + w / 2 + 4, x));
  const top = below ? y + gap : y - gap - h;
  const left = cx - w / 2;
  const pointerX = Math.min(left + w - 14 * s, Math.max(left + 14 * s, x));
  const pointerY = below ? top : top + h;
  const dir = below ? -1 : 1;

  const hovered = shown.find((p) => p.id === hover);
  const hoveredIndex = hovered ? shown.indexOf(hovered) : -1;
  const tipX = left + pad + ar + hoveredIndex * step;

  return (
    <g onPointerDown={(e) => e.stopPropagation()} className="bloom-pop">
      <defs>
        <filter id="pill-shadow" x="-30%" y="-30%" width="160%" height="190%">
          <feDropShadow dx="0" dy={2 * s} stdDeviation={3 * s} floodColor="#0d1f17" floodOpacity="0.18" />
        </filter>
      </defs>

      <g filter="url(#pill-shadow)">
        <rect x={left} y={top} width={w} height={h} rx={h / 2} fill="var(--surface)" />
        <path d={`M ${pointerX - 7 * s} ${pointerY} L ${pointerX} ${pointerY + dir * 8 * s} L ${pointerX + 7 * s} ${pointerY} Z`} fill="var(--surface)" />
      </g>

      {shown.map((p, i) => {
        const [bg, fg] = toneFor(p.name);
        const px = left + pad + ar + i * step;
        const py = top + h / 2;
        return (
          <g key={p.id} transform={`translate(${px} ${py})`} style={{ isolation: "isolate" }}>
            <Link
              href={`/directory/${p.id}`}
              aria-label={`${p.name}, ${p.profession}, ${city}`}
              onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(p.id)} onBlur={() => setHover(null)}
            >
              <circle r={ar + 2.2 * s} fill="var(--surface)" />
              <circle r={ar} fill={bg} />
              <text textAnchor="middle" dy="0.35em" fontSize={ar * 0.8} fontWeight={800} fill={fg} className="pointer-events-none">
                {initials(p.name)}
              </text>
            </Link>
          </g>
        );
      })}

      {extra > 0 && (
        <Link href={`/directory?q=${encodeURIComponent(city)}`} aria-label={`${extra} more alumni in ${city}`}>
          <text
            x={left + pad + pileW + 10 * s} y={top + h / 2} dy="0.36em"
            fontSize={15 * s} fontWeight={800} fill="var(--odaa-800)"
          >
            +{extra}
          </text>
        </Link>
      )}

      {hovered && (
        <g transform={`translate(${tipX} ${below ? top + h + 16 * s : top - 8 * s})`} className="pointer-events-none">
          <text textAnchor="middle" fontSize={12 * s} fontWeight={800} fill="var(--ink)" stroke="var(--surface)" strokeWidth={4 * s} paintOrder="stroke">{hovered.name}</text>
          <text y={13 * s} textAnchor="middle" fontSize={10 * s} fontWeight={600} fill="var(--muted)" stroke="var(--surface)" strokeWidth={3.5 * s} paintOrder="stroke">{hovered.profession}</text>
        </g>
      )}
    </g>
  );
}
