// Interim ODASBS mark: a ring (the network), a gold dot (a graduate out in the world) and a sprout (growth).
// Replace with the official ODA logo when available.
export function OdaaMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
  <defs><linearGradient id="odaa-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f5a3c"/><stop offset="1" stop-color="#083524"/></linearGradient></defs>
  <rect width="48" height="48" rx="12" fill="url(#odaa-g)" />
  <path d="M33.5 14.6A13 13 0 1 0 37 24" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
  <circle cx="35.3" cy="13" r="3.4" fill="#e3ab2a" />
  <path d="M24 31v-7" stroke="#7fd8ab" strokeWidth="2.6" strokeLinecap="round" />
  <path d="M24 24c0-3.6 2.4-5.6 5.4-5.6 0 3.2-2.2 5.6-5.4 5.6zM24 26.6c0-3-2-4.6-4.6-4.6 0 2.7 1.9 4.6 4.6 4.6z" fill="#7fd8ab" />
    </svg>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <OdaaMark />
      <span className={`text-[0.95rem] font-extrabold tracking-tight ${light ? "text-white" : "text-odaa-900"}`}>
        ODASBS <span className={`font-medium ${light ? "text-white/60" : "text-muted"}`}>Alumni</span>
      </span>
    </span>
  );
}
