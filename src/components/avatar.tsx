const tones = [
  "bg-odaa-800 text-white",
  "bg-odaa-600 text-white",
  "bg-oro-gold text-odaa-900",
  "bg-odaa-100 text-odaa-800",
  "bg-odaa-900 text-oro-gold",
];

export function Avatar({ name, size = 56 }: { name: string; size?: number }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  const tone = tones[[...name].reduce((h, c) => h + c.charCodeAt(0), 0) % tones.length];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${tone}`}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}
