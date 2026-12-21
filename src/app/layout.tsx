import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { Nav, Footer } from "@/components/chrome";
import { getViewer } from "@/lib/viewer";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "ODASBS Alumni", template: "%s · ODASBS Alumni" },
  description: "The alumni network of ODA Special Boarding School (ODASBS). Reconnect with classmates, volunteer, and stay in the loop.",
  openGraph: { title: "ODASBS Alumni", description: "Once ODASBS, always ODASBS.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0b4530", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const v = await getViewer();
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only z-[60] rounded-md bg-odaa-800 px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <Nav viewer={v ? { name: v.name, admin: v.role === "admin" } : null} />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
