import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Touch from "@/components/Touch";
import { SITE } from "@/lib/site";
import { instantEnabled } from "@/lib/instant";

// The two typefaces, served with the site and preloaded so headings and text appear in the right font straight away
// (they used to be found only after the stylesheet loaded). Same files as before, from the @fontsource-variable packages.
const outfit = localFont({ src: "../../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2", variable: "--font-outfit", weight: "100 900", display: "swap" });
const hanken = localFont({ src: "../../node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2", variable: "--font-hanken", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Toursside: tour operator and travel agency software for bookings, CRM and itineraries", template: "%s | Toursside" },
  description: SITE.description,
  keywords: ["tour booking software", "tour operator software Egypt", "travel agency software Middle East", "DMC software", "itinerary builder", "travel agency management software", "tour operator software", "travel booking management system", "tour management software", "travel CRM", "tour operator CRM", "travel agency SaaS", "travel business management software", "group tour management software", "passenger manifest software", "travel agency back office software", "travel agency visa tracking software", "flight ticket management for travel agents", "hotel booking management for travel agencies", "airport transfer management software", "travel invoice templates", "tour operator software UAE", "tour operator software Saudi Arabia"],
  applicationName: SITE.name,
  alternates: { canonical: "/", languages: { en: "/", ar: "/ar", "x-default": "/" } },
  openGraph: { type: "website", siteName: SITE.name, title: "Toursside: the operating system behind your travel business", description: SITE.description, url: "/", locale: "en" },
  twitter: { card: "summary_large_image", title: "Toursside: the operating system behind your travel business", description: SITE.description },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#071827", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${hanken.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header instant={instantEnabled()} />
        <main id="main">{children}</main>
        <Footer />
        <Touch />
      </body>
    </html>
  );
}
