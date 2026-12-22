export const str = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? "").trim().slice(0, max);
export const int = (fd: FormData, k: string) => { const n = parseInt(String(fd.get(k) ?? ""), 10); return Number.isFinite(n) ? n : 0; };
export const bool = (fd: FormData, k: string) => fd.get(k) === "on";
export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "post";

export const SCHOOLS = ["Adama", "Bishoftu"] as const;
export const FIELDS = ["Agriculture", "Business", "Design", "Development", "Education", "Engineering", "Law", "Media", "Medicine", "Public Service", "Technology", "Other"] as const;
export const EVENT_KINDS = ["Reunion", "Meetup", "Career", "Service", "Webinar", "Other"] as const;
export const JOB_TYPES = ["Job", "Scholarship", "Internship", "Fellowship", "Grant", "Volunteer", "Mentorship", "Other"] as const;
export const NEWS_CATEGORIES = ["Announcement", "Community", "Events", "Spotlight", "Volunteering"] as const;
export const FIRST_YEAR = 2014; // ODASBS opened in 2014
export const validBatch = (n: number) => n >= FIRST_YEAR && n <= new Date().getFullYear() + 1;

// Optional contact details. Each returns the cleaned value, or null if it is present but invalid.
export const cleanEmail = (s: string) => (!s ? "" : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : null);

// A profile link must really point at that network, so a "LinkedIn" button can never lead somewhere else.
const profileLink = (s: string, hosts: string[]) => {
  if (!s) return "";
  if (/\s/.test(s)) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    const host = u.hostname.toLowerCase().replace(/^(www|m|web)\./, "");
    const ok = hosts.some((h) => host === h || (h === "linkedin.com" && host.endsWith(".linkedin.com")));
    if (!ok || u.username || u.password || u.port || u.pathname === "/") return null;
    u.protocol = "https:";
    return u.toString();
  } catch {
    return null;
  }
};
export const cleanLinkedin = (s: string) => profileLink(s, ["linkedin.com"]);
export const cleanFacebook = (s: string) => profileLink(s, ["facebook.com", "fb.com"]);
// Accepts @username, username or a t.me link.
export const cleanTelegram = (s: string) => {
  const name = /^@?([a-z][a-z0-9_]{3,31})$/i.exec(s)?.[1];
  return name ? `https://t.me/${name}` : profileLink(s, ["t.me", "telegram.me"]);
};
export const cleanPhone = (s: string) => (!s ? "" : /^\+?[\d\s().-]{6,25}$/.test(s) ? s : null);
