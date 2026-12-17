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

import { SITE_URL, SITE_NAME, DEFAULT_TITLE, DEFAULT_DESCRIPTION } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    url: SITE_URL,
    images: [
      {
        url: "/images/hero/hero-cinematic.jpg",
        width: 1920,
        height: 1080,
        alt: "DESIGN TEMPTATION — Interior Designers & Architects in Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/images/hero/hero-cinematic.jpg"],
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
  verification: {
    google: "VcOxg_TD-vji3nbL2pMGfSfxVlwU1Y93wte18l95HjY",
  },
};

import { AuthProvider } from "@/components/AuthProvider";
import { AuthModal } from "@/components/AuthModal";
import { DesignGuideProvider } from "@/components/DesignGuideProvider";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { WhatsAppFloatingButton } from "@/components/WhatsAppFloatingButton";
import {
  fetchSiteSettings,
  resolveOfficialPhone,
  resolveOfficialInstagramUrl,
} from "@/lib/site-settings";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteSettings = await fetchSiteSettings();
  const officialPhone = resolveOfficialPhone(siteSettings.phone);
  const officialInstagram = resolveOfficialInstagramUrl(siteSettings.instagram_url);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#organization`,
        name: siteSettings.studio_name,
        alternateName: `${siteSettings.studio_name} — ${siteSettings.tagline}`,
        description: DEFAULT_DESCRIPTION,
        url: SITE_URL,
        logo: `${SITE_URL}/images/brand/design-temptation-logo.png`,
        image: `${SITE_URL}/images/hero/hero-cinematic.jpg`,
        email: siteSettings.email,
        telephone: officialPhone,
        address: {
          "@type": "PostalAddress",
          streetAddress: siteSettings.address_line1,
          addressLocality: siteSettings.city,
          addressRegion: siteSettings.state,
          postalCode: siteSettings.postal_code,
          addressCountry: siteSettings.country,
        },
        areaServed: [
          { "@type": "City", name: "Bengaluru" },
          { "@type": "State", name: "Karnataka" },
          { "@type": "Country", name: "India" },
        ],
        sameAs: [officialInstagram],
        hasMap: siteSettings.maps_url,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: siteSettings.studio_name,
        alternateName: siteSettings.tagline,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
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
