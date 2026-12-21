"use client";

import { useEffect, useState } from "react";
import { LuMoonStar, LuSun } from "react-icons/lu";

type Theme = "light" | "dark";

// The initial theme is applied by an inline script in <head> (see layout) so there is no flash.
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    setTheme(next);
  }

  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-line text-ink/75 transition-all hover:border-odaa-600 hover:bg-odaa-50 hover:text-odaa-700 active:scale-95"
    >
      {/* Both icons render so server and client markup match; CSS shows the right one. */}
      <LuMoonStar className="theme-moon" size={18} aria-hidden />
      <LuSun className="theme-sun" size={18} aria-hidden />
    </button>
  );
}
