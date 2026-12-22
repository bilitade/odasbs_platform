import Link from "next/link";
import { Brand } from "./logo";
import { FaFacebook, FaLinkedin, FaTelegram } from "react-icons/fa6";
import { navLinks, socialLinks } from "./links";

const social = [
  { href: socialLinks.telegram, label: "Telegram", Icon: FaTelegram },
  { href: socialLinks.facebook, label: "Facebook", Icon: FaFacebook },
  { href: socialLinks.linkedin, label: "LinkedIn", Icon: FaLinkedin },
];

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
        <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
          <p className="text-[0.7857rem] text-muted">Oromia Development Association · ODA Special Boarding School Alumni</p>
          <ul className="-ml-2 flex sm:-mr-2 sm:ml-0">
            {social.map(({ href, label, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`ODASBS Alumni on ${label}`} title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-odaa-100 hover:text-odaa-700">
                  <Icon size={18} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

export function PageHead({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub: string }) {
  return (
    <section className="border-b border-line bg-odaa-50">
      <div className="wrap py-5 md:py-7">
        <h1 className="t-h1 text-odaa-900">{title}</h1>
        <p className="t-lead mt-2 max-w-2xl">{sub}</p>
      </div>
    </section>
  );
}
