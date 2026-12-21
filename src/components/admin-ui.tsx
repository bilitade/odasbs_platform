import Link from "next/link";

const MESSAGES: Record<string, [tone: "ok" | "err", text: string]> = {
  saved: ["ok", "Saved."], deleted: ["ok", "Deleted."], approved: ["ok", "Member approved."], rejected: ["ok", "Application declined."],
  reopened: ["ok", "Moved back to pending."], linked: ["ok", "Profile link updated."], promoted: ["ok", "Now an administrator."],
  demoted: ["ok", "Administrator rights removed."], samples: ["ok", "Sample content removed."], loaded: ["ok", "Sample students, events, news and opportunities loaded."],
  "no-application": ["err", "That person has not submitted their details yet, so a profile cannot be created. Link an existing record instead."],
  taken: ["err", "That alumni record already belongs to another account."], "bad-link": ["err", "Choose a record to link."],
  self: ["err", "You cannot do that to your own account."],
};

export function Flash({ msg }: { msg?: string | string[] }) {
  const raw = typeof msg === "string" ? msg : undefined;
  const bulk = raw?.startsWith("bulk:") ? Number(raw.slice(5)) : null;
  const m = bulk !== null ? (["ok", `Updated ${bulk} ${bulk === 1 ? "record" : "records"}.`] as ["ok", string]) : raw ? MESSAGES[raw] : undefined;
  if (!m) return null;
  return (
    <p role={m[0] === "err" ? "alert" : "status"} className={`mb-4 rounded-md px-3 py-2 text-sm font-semibold ${m[0] === "err" ? "bg-red-50 text-oro-red" : "bg-odaa-50 text-odaa-800"}`}>
      {m[1]}
    </p>
  );
}

export function FormError({ show, children }: { show: boolean; children: React.ReactNode }) {
  return show ? <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-oro-red">{children}</p> : null;
}

export function ListHead({ title, sub, href, cta }: { title: string; sub?: string; href?: string; cta?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight text-odaa-900">{title}</h2>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {href && <Link href={href} className="btn btn-primary !min-h-[34px] !px-3.5 text-[0.8125rem]">{cta}</Link>}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="panel p-6 text-center text-sm text-muted">{children}</p>;
}
