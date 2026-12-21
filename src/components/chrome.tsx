import Link from "next/link";
import { Brand } from "./logo";
import { navLinks } from "./links";

export { Nav } from "./nav";

export function Footer({ signedIn = false }: { signedIn?: boolean }) {
  const links = [...navLinks, signedIn ? { href: "/account", label: "My account" } : { href: "/sign-in", label: "Sign in" }];
  return (
    <footer className="mt-auto border-t border-line bg-odaa-50 text-ink">
      <div className="wrap flex flex-col gap-5 py-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-sm">
          <Brand />
          <p className="mt-2 text-xs leading-relaxed text-muted">The alumni network of ODA Special Boarding School.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem]">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="font-semibold text-ink/75 transition-colors hover:text-odaa-600">{l.label}</Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="wrap py-3 text-[0.6875rem] text-muted">Oromia Development Association · ODA Special Boarding School Alumni</p>
      </div>
    </footer>
  );
}

export function PageHead({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub: string }) {
  return (
    <section className="border-b border-line bg-odaa-50">
      <div className="wrap py-8 md:py-10">
        {eyebrow && <p className="t-eyebrow mb-4">{eyebrow}</p>}
        <h1 className="t-h1 text-odaa-900">{title}</h1>
        <p className="t-lead mt-4 max-w-2xl">{sub}</p>
      </div>
    </section>
  );
}
