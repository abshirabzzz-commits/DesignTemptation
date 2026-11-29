import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DESIGN TEMPTATION | Interiors & Architecture",
    template: "%s | DESIGN TEMPTATION",
  },
  description:
    "DESIGN TEMPTATION is an interior design and architecture studio in Bengaluru shaping thoughtful residential and commercial spaces through light, materiality, and turnkey execution.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "DESIGN TEMPTATION | Interiors & Architecture",
    description:
      "Interior design and architecture studio in Bengaluru shaping thoughtful residential and commercial spaces through light, materiality, and turnkey execution.",
    type: "website",
    siteName: "DESIGN TEMPTATION",
    locale: "en_IN",
    url: SITE_URL,
    images: [
      {
        url: "/images/hero/hero-main.jpg",
        width: 1920,
        height: 1080,
        alt: "DESIGN TEMPTATION — Interiors & Architecture",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DESIGN TEMPTATION | Interiors & Architecture",
    description:
      "Interior design and architecture studio in Bengaluru shaping thoughtful residential and commercial spaces through light, materiality, and turnkey execution.",
    images: ["/images/hero/hero-main.jpg"],
  },
  icons: {
    icon: [
      { url: "/images/brand/design-temptation-logo.png", type: "image/png" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    apple: [
      { url: "/images/brand/design-temptation-logo.png" },
    ],
  },
};

import { AuthProvider } from "@/components/AuthProvider";
import { AuthModal } from "@/components/AuthModal";
import { DesignGuideProvider } from "@/components/DesignGuideProvider";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { WhatsAppFloatingButton } from "@/components/WhatsAppFloatingButton";
import { fetchSiteSettings } from "@/lib/site-settings";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteSettings = await fetchSiteSettings();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "name": siteSettings.studio_name,
    "alternateName": `${siteSettings.studio_name} — ${siteSettings.tagline}`,
    "description":
      "DESIGN TEMPTATION is an interior design and architecture studio in Bengaluru shaping thoughtful residential and commercial spaces through light, materiality, and turnkey execution.",
    "url": SITE_URL,
    "logo": `${SITE_URL}/images/brand/design-temptation-logo.png`,
    "image": `${SITE_URL}/images/hero/hero-main.jpg`,
    "email": siteSettings.email,
    "telephone": siteSettings.phone,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": siteSettings.address_line1,
      "addressLocality": siteSettings.city,
      "addressRegion": siteSettings.state,
      "postalCode": siteSettings.postal_code,
      "addressCountry": siteSettings.country
    },
    "hasMap": siteSettings.maps_url
  };

  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} scroll-smooth`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[#FAF8F5] text-[#1A1A1A] font-sans antialiased selection:bg-[#1A1A1A] selection:text-[#FAF8F5] overflow-x-clip" suppressHydrationWarning>
        <SiteSettingsProvider initialSettings={siteSettings}>
          <AuthProvider>
            <DesignGuideProvider>
              <AuthModal />
              {children}
              <WhatsAppFloatingButton />
            </DesignGuideProvider>
          </AuthProvider>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
