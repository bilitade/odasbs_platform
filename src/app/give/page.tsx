import type { Metadata } from "next";
import { PageHead } from "@/components/chrome";

export const metadata: Metadata = { title: "Give back" };

const funds = [
  { t: "Scholarship Fund", d: "Cover university application and travel costs for top graduates.", pct: 62 },
  { t: "Library and Labs", d: "Modernise the science labs and the e-library at ODASBS.", pct: 38 },
  { t: "Emergency Student Aid", d: "Help current students facing sudden hardship.", pct: 81 },
];

export default function Give() {
  return (
    <>
      <PageHead eyebrow="Give back" title="Small gifts, shared by 1,500 graduates" sub="Choose a fund. Every contribution goes straight to students at ODASBS." />
      <div className="wrap py-10 md:py-16">
        <ul className="divide-y divide-line border-y border-line">
          {funds.map((f) => (
            <li key={f.t} className="grid gap-5 py-8 md:grid-cols-[1.2fr_1fr_auto] md:items-center md:gap-12">
              <div>
                <h2 className="t-h3 text-odaa-900">{f.t}</h2>
                <p className="mt-1 text-muted">{f.d}</p>
              </div>
              <div>
                <div className="h-1.5 rounded-full bg-odaa-100" role="progressbar" aria-valuenow={f.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${f.t} progress`}>
                  <div className="h-1.5 rounded-full bg-odaa-700" style={{ width: `${f.pct}%` }} />
                </div>
                <p className="mt-2 text-xs font-semibold text-muted">{f.pct}% of goal</p>
              </div>
              <button className="btn btn-gold">Donate</button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
