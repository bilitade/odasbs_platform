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
export const cleanUrl = (s: string) => (!s ? "" : /^https:\/\/\S+$/i.test(s) ? s : null);
export const cleanPhone = (s: string) => (!s ? "" : /^\+?[\d\s().-]{6,25}$/.test(s) ? s : null);
