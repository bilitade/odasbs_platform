import Link from "next/link";
import { Brand } from "./logo";
import { navLinks } from "./links";

export { Nav } from "./nav";

export function Footer({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <footer className="mt-auto bg-deep text-white">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Brand light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
            The alumni network of ODA Special Boarding School. For everyone who completed Grades 9 to 12.
          </p>
        </div>
        <nav aria-label="Explore">
          <p className="t-eyebrow !text-oro-gold">Explore</p>
          <ul className="mt-4 space-y-3 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/75 hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="t-eyebrow !text-oro-gold">Get involved</p>
          <ul className="mt-4 space-y-3 text-sm">
            {!signedIn && <li><Link href="/join" className="text-white/75 hover:text-white">Join the network</Link></li>}
            <li>{signedIn ? <Link href="/account" className="text-white/75 hover:text-white">My account</Link> : <Link href="/sign-in" className="text-white/75 hover:text-white">Sign in</Link>}</li>
            <li><Link href="/volunteer" className="text-white/75 hover:text-white">Volunteer</Link></li>
            <li><Link href="/opportunities" className="text-white/75 hover:text-white">Opportunities</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="wrap py-5 text-xs text-white/45">Oromia Development Association · ODA Special Boarding School Alumni</p>
      </div>
    </footer>
  );
}

export function PageHead({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub: string }) {
  return (
    <section className="border-b border-line bg-odaa-50">
      <div className="wrap py-12 md:py-16">
        {eyebrow && <p className="t-eyebrow mb-4">{eyebrow}</p>}
        <h1 className="t-h1 text-odaa-900">{title}</h1>
        <p className="t-lead mt-4 max-w-2xl">{sub}</p>
      </div>
    </section>
  );
}
