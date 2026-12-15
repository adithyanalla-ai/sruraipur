import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { site, university } from "@/config/university";
import { MobileBar } from "@/components/layout/MobileBar";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Analytics } from "@/components/layout/Analytics";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${university.shortName} Raipur` },
  description: site.description,
  keywords: site.keywords,
  applicationName: "SRU Admissions Open 2027",
  authors: [{ name: university.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: university.name,
    title: site.title,
    description: site.description,
    locale: "en_IN",
    images: [{ url: "/images/brand/og-image.jpg", width: 1200, height: 630, alt: "Shri Rawatpura Sarkar University, Admissions Open 2027" }],
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: ["/images/brand/og-image.jpg"] },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFBF5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="sr-only z-[100] rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to main content
        </a>
        <Providers>
          {children}
          <MobileBar />
          <FloatingWhatsApp />
          <Analytics />
        </Providers>
      </body>
    </html>
  );
}
