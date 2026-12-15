import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { getAssets } from "@/lib/assets";
import { site, university } from "@/config/university";
import { MobileBar } from "@/components/layout/MobileBar";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Analytics } from "@/components/layout/Analytics";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${university.shortName} Raipur` },
  description: site.description,
  keywords: site.keywords,
  applicationName: "SRU Admissions 2027",
  authors: [{ name: university.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: university.name,
    title: site.title,
    description: site.description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFBF5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const assets = getAssets();
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="sr-only z-[100] rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to main content
        </a>
        <Providers assets={assets}>
          {children}
          <MobileBar />
          <FloatingWhatsApp />
          <Analytics />
        </Providers>
      </body>
    </html>
  );
}
