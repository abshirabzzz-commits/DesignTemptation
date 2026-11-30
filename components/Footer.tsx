"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  ChevronRight,
  Compass,
  Home,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { BRAND, FOOTER_NAV_ITEMS, SERVICES } from "@/data/content";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { buildTelHref, buildWhatsAppUrl, resolveOfficialInstagramUrl } from "@/lib/site-settings";

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  residential: Home,
  commercial: Building2,
  architecture: Compass,
  "turnkey-execution": Layers,
};

export function Footer() {
  const settings = useSiteSettings();
  const phoneDigits = (settings.phone || "").replace(/\D/g, "");
  const effectivePhone =
    !phoneDigits || phoneDigits.endsWith("9876543210") || phoneDigits.endsWith("9539666347")
      ? "+91 8951022421"
      : settings.phone;
  const whatsappHref = buildWhatsAppUrl(effectivePhone);
  const telHref = buildTelHref(effectivePhone);
  const instagramHref = resolveOfficialInstagramUrl(settings.instagram_url);
  const mapsHref = settings.maps_url || BRAND.googleMapsUrl;

  return (
    <footer className="relative bg-[#16120F] text-[#FAF8F5] border-t border-[#C5A880]/25 overflow-hidden pt-10 sm:pt-16 pb-8 sm:pb-9">
      {/* Subtle Architectural Interior Background Texture with Dark Walnut Overlay */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <Image
          src="/images/cta/cta-atmosphere.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-15"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(125deg, rgba(22,18,15,0.97) 0%, rgba(28,22,17,0.93) 55%, rgba(40,30,22,0.88) 100%)",
          }}
        />
        <div className="absolute right-0 top-0 w-96 h-96 rounded-full bg-[#C5A880]/[0.06] blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-8 sm:space-y-14">
        {/* ================================================================
            4-COLUMN LUXURY EDITORIAL GRID
            ================================================================ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-10">
          {/* COLUMN 1 — BRAND, CTA & SOCIALS */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3.5 sm:space-y-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 sm:gap-3.5 group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B58E]"
              aria-label="DESIGN TEMPTATION - INTERIORS & ARCHITECTURE"
            >
              <div className="relative w-8 h-7 sm:w-10 sm:h-9 shrink-0 brightness-0 invert opacity-95">
                <Image
                  src={BRAND.logo}
                  alt="DESIGN TEMPTATION Interiors & Architecture"
                  width={354}
                  height={297}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="h-5 sm:h-7 w-px bg-white/20 shrink-0" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="font-sans text-[12.5px] sm:text-sm font-semibold tracking-[0.18em] sm:tracking-[0.22em] text-[#FAF8F5] leading-tight">
                  {settings.studio_name || BRAND.name}
                </span>
                <span className="font-sans text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] text-[#D4B58E] uppercase leading-tight pt-0.5 sm:pt-1">
                  {settings.tagline || BRAND.tagline}
                </span>
              </div>
            </Link>

            <p className="max-w-[320px] sm:max-w-sm text-[15px] sm:text-[13.5px] text-[#C5B9AA] font-light leading-[1.6] sm:leading-relaxed">
              Bespoke architecture and interior curation. Crafting enduring private spaces through
              tactile materiality, natural diurnal light, and spatial clarity.
            </p>

            {/* Consultation CTA */}
            <div className="pt-0.5 sm:pt-1">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 sm:gap-2.5 h-10 sm:h-11 px-4 sm:px-6 rounded-full border border-[#C5A880]/55 bg-[#241D17]/80 hover:bg-[#C5A880] text-[#FAF8F5] hover:text-[#171615] font-sans text-[10.5px] sm:text-[11px] font-semibold tracking-[0.14em] sm:tracking-[0.18em] uppercase transition-all duration-300"
              >
                <ArrowRight
                  className="w-3.5 h-3.5 text-[#D4B58E] group-hover:text-[#171615] transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
                <span>Let&rsquo;s Discuss Your Space</span>
              </Link>
            </div>

            {/* Existing Social & Messaging Channels Only */}
            <div className="flex items-center gap-2.5 sm:gap-3 pt-0.5 sm:pt-1">
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Design Temptation on Instagram (opens in a new tab)"
                title="Instagram"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#C5A880]/30 bg-white/[0.04] hover:border-[#D4B58E] hover:bg-[#C5A880]/15 text-[#D4B58E] hover:text-[#FAF8F5] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with Design Temptation on WhatsApp (${effectivePhone}, opens in a new tab)`}
                title="WhatsApp"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#C5A880]/30 bg-white/[0.04] hover:border-[#D4B58E] hover:bg-[#C5A880]/15 text-[#D4B58E] hover:text-[#FAF8F5] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E]"
              >
                <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* COLUMN 2 — QUICK LINKS */}
          <div className="sm:col-span-1 lg:col-span-2 space-y-2.5 sm:space-y-4">
            <h3 className="font-serif text-[19px] sm:text-xl font-light text-[#FAF8F5] tracking-wide">
              Quick Links
            </h3>
            <ul className="divide-y divide-white/[0.07]">
              {FOOTER_NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="group flex items-center justify-between py-2 sm:py-2.5 text-[13.5px] text-[#C5B9AA] hover:text-[#D4B58E] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ChevronRight
                      className="w-3.5 h-3.5 text-[#8C7A65] group-hover:text-[#D4B58E] group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 3 — OUR SERVICES */}
          <div className="sm:col-span-1 lg:col-span-3 space-y-2.5 sm:space-y-4">
            <h3 className="font-serif text-[19px] sm:text-xl font-light text-[#FAF8F5] tracking-wide">
              Our Services
            </h3>
            <ul className="divide-y divide-white/[0.07]">
              {SERVICES.map((service) => {
                const Icon = SERVICE_ICONS[service.slug] || Compass;
                return (
                  <li key={service.id}>
                    <Link
                      href={`/services#${service.slug}`}
                      className="group flex items-center justify-between gap-3 py-2 sm:py-2.5 text-[13.5px] text-[#C5B9AA] hover:text-[#D4B58E] transition-colors"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-lg border border-[#C5A880]/25 bg-white/[0.03] group-hover:border-[#D4B58E]/50 flex items-center justify-center shrink-0 text-[#D4B58E] transition-colors">
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <span className="truncate">{service.title}</span>
                      </span>
                      <ChevronRight
                        className="w-3.5 h-3.5 shrink-0 text-[#8C7A65] group-hover:text-[#D4B58E] group-hover:translate-x-0.5 transition-all"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* COLUMN 4 — GET IN TOUCH */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-3 sm:space-y-4">
            <h3 className="font-serif text-[19px] sm:text-xl font-light text-[#FAF8F5] tracking-wide">
              Get In Touch
            </h3>
            <div className="space-y-3 sm:space-y-4 text-[13.5px] text-[#C5B9AA] font-light">
              {/* Location */}
              <div className="flex items-start gap-3">
                <MapPin
                  className="w-4 h-4 text-[#D4B58E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1 min-w-0">
                  <p className="text-[#FAF8F5] font-normal leading-snug">
                    {settings.address_line1}
                  </p>
                  <p className="text-xs text-[#A89885] leading-snug">
                    {settings.city}, {settings.state} {settings.postal_code}, {settings.country}
                  </p>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-[#D4B58E] hover:text-[#FAF8F5] transition-colors pt-0.5"
                  >
                    <span>View on Google Maps</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Phone / WhatsApp */}
              <div className="flex items-start gap-3">
                <Phone
                  className="w-4 h-4 text-[#D4B58E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-0.5 min-w-0">
                  <a
                    href={telHref}
                    className="block text-[#FAF8F5] hover:text-[#D4B58E] transition-colors font-normal"
                  >
                    {effectivePhone}
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-[#A89885] hover:text-[#D4B58E] transition-colors"
                  >
                    <span>Call or Chat on WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3">
                <Mail
                  className="w-4 h-4 text-[#D4B58E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-0.5 min-w-0">
                  <a
                    href={`mailto:${settings.email}`}
                    className="block text-[#FAF8F5] hover:text-[#D4B58E] transition-colors font-normal break-all"
                  >
                    {settings.email}
                  </a>
                  <p className="text-xs text-[#A89885]">Private commissions by appointment</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            BOTTOM STRIP: COPYRIGHT, DEVELOPER CREDIT, WHATSAPP & BACK TO TOP
            ================================================================ */}
        <div className="pt-6 sm:pt-7 border-t border-[#D4B58E]/20 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#A89885] font-light">
          <p className="text-center md:text-left">
            &copy; 2026 DESIGN TEMPTATION. All rights reserved.
          </p>

          <p className="text-center text-[#B8ACA0]">
            Designed &amp; Developed by{" "}
            <a
              href="https://wa.me/917356726037?text=Hi%20Abshir%2C%20I%20found%20your%20work%20through%20the%20Design%20Temptation%20website.%20I%27d%20like%20to%20know%20more%20about%20your%20web%20development%20services."
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#FAF8F5] hover:text-[#D4B58E] transition-colors tracking-[0.06em]"
              aria-label="Chat with Abshir on WhatsApp (opens in a new tab)"
            >
              ABSHIR
            </a>
          </p>

          <div className="flex items-center gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Chat on WhatsApp (${effectivePhone}, opens in a new tab)`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#C5A880]/30 bg-white/[0.04] hover:border-[#D4B58E] hover:bg-[#C5A880]/15 text-[#FAF8F5] text-[11px] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>

            <a
              href="#top"
              aria-label="Back to top"
              title="Back to top"
              className="w-9 h-9 rounded-full border border-[#C5A880]/35 bg-white/[0.04] hover:border-[#D4B58E] hover:bg-[#C5A880] text-[#FAF8F5] hover:text-[#171615] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E]"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
