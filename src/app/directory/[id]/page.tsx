import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAlumnus } from "@/lib/db";
import { FaFacebook, FaLinkedin, FaTelegram, FaWhatsapp } from "react-icons/fa6";
import { Avatar } from "@/components/avatar";
import { getViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/directory/[id]">): Promise<Metadata> {
  const { id } = await params;
  const a = /^\d+$/.test(id) ? await getAlumnus(Number(id)) : null;
  return { title: a?.name ?? "Profile" };
}

export default async function Profile({ params }: PageProps<"/directory/[id]">) {
  const { id } = await params;
  const a = /^\d+$/.test(id) ? await getAlumnus(Number(id)) : null;
  if (!a) notFound();
  const viewer = await getViewer();
  const first = a.name.split(" ")[0];
  const email = a.contact_email ?? "", linkedin = a.linkedin ?? "", facebook = a.facebook ?? "", telegram = a.telegram ?? "", phone = a.phone ?? "";
  const digits = phone.replace(/\D/g, "");
  const hasContact = Boolean(email || linkedin || facebook || telegram || phone);
  const mentorMail = email && a.mentor
    ? `mailto:${email}?subject=${encodeURIComponent("Mentorship request from an ODASBS alum")}&body=${encodeURIComponent(`Hello ${first},\n\nI found your profile on the ODASBS alumni platform and would love your guidance on…\n\nThank you,\n${viewer?.name ?? ""}`)}`
    : null;

  const facts: [string, string][] = [
    ["Class of", String(a.batch)],
    ["Campus", `ODASBS ${a.school}`],
    ["Field", a.field],
    ["Based in", `${a.city}, ${a.country}`],
    ["Employer", a.employer],
  ];

  return (
    <div className="wrap max-w-3xl py-5 md:py-8">
      <Link href="/directory" className="link-u text-[0.8125rem]">Back to directory</Link>
      <header className="mt-4 flex items-center gap-4">
        <Avatar name={a.name} size={72} />
        <div>
          <h1 className="t-h1 text-odaa-900">{a.name}</h1>
          <p className="t-lead mt-1">{a.profession}, {a.employer}</p>
          {a.mentor && <span className="badge mt-2">Available as mentor</span>}
        </div>
      </header>

      <section className="mt-6">
        <h2 className="t-eyebrow">About</h2>
        <p className="mt-2 text-base leading-relaxed">{a.bio}</p>
      </section>

      <dl className="mt-6 divide-y divide-line border-y border-line">
        {facts.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6 py-4">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="text-right text-sm font-bold">{v}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="contact" className="panel mt-6 p-4 sm:p-5">
        <h2 id="contact" className="t-h3 text-odaa-900">Get in touch with {first}</h2>
        {viewer?.status === "approved" ? (
          hasContact ? (
            <>
              <p className="mt-1 text-sm text-muted">Shared by {first} with ODASBS members. Please be respectful of their time.</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {email && <a href={`mailto:${email}`} className="btn btn-primary">Email {first}</a>}
                {mentorMail && <a href={mentorMail} className="btn btn-secondary">Request mentorship</a>}
                {linkedin && <a href={linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><FaLinkedin aria-hidden />LinkedIn</a>}
                {facebook && <a href={facebook} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><FaFacebook aria-hidden />Facebook</a>}
                {telegram && <a href={telegram} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><FaTelegram aria-hidden />Telegram</a>}
                {phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="btn btn-secondary">Call</a>}
                {phone && phone.trim().startsWith("+") && digits.length >= 8 && (
                  <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><FaWhatsapp aria-hidden />WhatsApp</a>
                )}
              </div>
            </>
          ) : (
            <p className="mt-2 text-muted">{first} has not shared contact details yet. Check back later{a.mentor ? ", or ask the alumni committee to introduce you" : ""}.</p>
          )
        ) : viewer ? (
          <p className="mt-2 text-muted">Contact details unlock once the committee approves your account. <Link href="/account" className="link-u">Check your status</Link></p>
        ) : (
          <>
            <p className="mt-2 text-muted">Contact details are only visible to approved ODASBS members, to keep everyone&apos;s information safe.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href="/sign-in" className="btn btn-primary">Sign in</Link>
              <Link href="/sign-up" className="btn btn-secondary">Join the network</Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
