import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { Nav, Footer } from "@/components/chrome";
import { getViewer } from "@/lib/viewer";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "ODASBS Alumni", template: "%s · ODASBS Alumni" },
  description: "The alumni network of ODA Special Boarding School (ODASBS). Reconnect with classmates, volunteer, and stay in the loop.",
  openGraph: { title: "ODASBS Alumni", description: "Same dorms. Different continents.", type: "website" },
};

// Runs before first paint: saved choice, otherwise the system preference.
const themeScript = `try{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

export const viewport: Viewport = { themeColor: "#0b4530", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const v = await getViewer();
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only z-[60] rounded-md bg-brand px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <Nav viewer={v ? { name: v.name, admin: v.role === "admin" } : null} />
        <main id="main" className="flex-1">{children}</main>
        <Footer signedIn={!!v} />
      </body>
    </html>
  );
}
