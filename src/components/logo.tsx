// Placeholder mark (Odaa tree). Replace with the official ODA logo when available.
export function OdaaMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
      <rect width="48" height="48" rx="9" fill="#0b4530" />
      <path d="M22.5 40V28h3v12z" fill="#d9a21f" />
      <path d="M24 8c-6 0-11 4-11 9.5 0 1 .2 2 .5 2.8C10.6 21.6 9 24 9 26.5 9 30 12 32 15.5 32c1.600 0 3-.4 4.200-1.200.9.5 2.400.8 4.300.8s3.400-.3 4.300-.8c1.200.8 2.600 1.200 4.200 1.200 3.500 0 6.500-2 6.500-5.500 0-2.500-1.600-4.900-4.500-6.700.3-.8.5-1.800.5-2.800C35 12 30 8 24 8z" fill="#3aa876" />
    </svg>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <OdaaMark />
      <span className={`text-[1.0625rem] font-extrabold tracking-tight ${light ? "text-white" : "text-odaa-900"}`}>
        ODASBS <span className={`font-medium ${light ? "text-white/60" : "text-muted"}`}>Alumni</span>
      </span>
    </span>
  );
}
