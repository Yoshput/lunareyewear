import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import AnalyticsTracker from "@/components/analytics/AnalyticsTracker";
import CookieConsentBanner from "@/components/ui/CookieConsentBanner";
import FloatingWaDock from "@/components/ui/FloatingWaDock";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-inter",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-pjs",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lunareyewear.com"),
  title: { default: "Lunar Eyewear", template: "%s | Lunar Eyewear" },
  description:
    "Lihat lebih jernih, tampil lebih berkarakter. Optik modern & terjangkau melayani seluruh Indonesia dan mancanegara.",
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Lunar Eyewear",
    url: "https://lunareyewear.com",
    title: "Lunar Eyewear - Optik Modern & Terjangkau",
    description:
      "Koleksi frame modern, softlens, pemeriksaan mata, dan Virtual Try-On 3D. Melayani seluruh Indonesia dan pengiriman mancanegara.",
    images: [{ url: "/images/campaign.webp", alt: "Lunar Eyewear" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lunar Eyewear - Optik Modern & Terjangkau",
    description:
      "Lihat lebih jernih, tampil lebih berkarakter. Koleksi frame modern, softlens, dan Virtual Try-On 3D.",
    images: ["/images/campaign.webp"],
  },
  icons: {
    icon: [{ url: "/brand/favicon-box.png", type: "image/png" }],
    apple: "/brand/favicon-box.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f9fc",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${plusJakartaSans.variable}`}>
      <head>
        <link rel="icon" type="image/png" href="/brand/favicon-box.png" />
      </head>
      <body>
        {children}
        <FloatingWaDock />
        <CookieConsentBanner />
        <AnalyticsTracker />
      </body>
    </html>
  );
}
