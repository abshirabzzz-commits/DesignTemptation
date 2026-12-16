import React from "react";
import type { Metadata } from "next";
import { ArrowRight, Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BRAND } from "@/data/content";
import { ProjectEnquiryForm } from "@/components/ProjectEnquiryForm";
import {
  fetchSiteSettings,
  buildTelHref,
  buildWhatsAppUrl,
  resolveOfficialPhone,
} from "@/lib/site-settings";
import { buildBreadcrumbSchema } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Our Bengaluru Interior Design Studio",
  description:
    "Book a consultation with DESIGN TEMPTATION at 101, Halasahalli Rd, Kavery Nagar, Bengaluru, or call +91 8951022421 for residential and commercial projects.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Our Bengaluru Interior Design Studio | DESIGN TEMPTATION",
    description:
      "Book a consultation with DESIGN TEMPTATION in Bengaluru for residential, commercial, and architectural commissions.",
    url: "/contact",
    images: [
      {
        url: "/images/studio/studio-atelier.jpg",
        width: 1600,
        height: 900,
        alt: "DESIGN TEMPTATION Studio Atelier in Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Our Bengaluru Interior Design Studio | DESIGN TEMPTATION",
    description:
      "Book a consultation with DESIGN TEMPTATION in Bengaluru for residential, commercial, and architectural commissions.",
    images: ["/images/studio/studio-atelier.jpg"],
  },
};

export default async function ContactPage() {
  const settings = await fetchSiteSettings();
  const displayPhone = resolveOfficialPhone(settings.phone);
  const telHref = buildTelHref(displayPhone);
  const whatsappHref = buildWhatsAppUrl(displayPhone);
  const emailAddress = settings.email || BRAND.email;
  const mapsHref = settings.maps_url || BRAND.googleMapsUrl;

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#1A110A] text-[#FAF8F5] overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Header />

      <main className="relative flex-1 pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-20 overflow-hidden">
        {/* Background Warm Brown Interior Photography (100% visible, cover/center) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage: "url('/images/hero/hero-main.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        {/* Single Balanced Dark-Brown Scrim for Text & Glass Form Readability */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-r from-[#1A1009]/68 via-[#1D120B]/48 to-[#140D08]/62"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
            {/* LEFT — Contact Information */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-sans tracking-[0.28em] uppercase text-[#D4B58E] font-medium">
                    GET IN TOUCH
                  </span>
                  <span className="w-16 h-[1px] bg-gradient-to-r from-[#D4B58E]/60 to-transparent" aria-hidden="true" />
                </div>

                <h1 className="font-serif text-[34px] sm:text-[42px] lg:text-[44px] xl:text-[48px] font-light text-[#FAF8F5] leading-[1.1] tracking-tight max-w-md">
                  Let&apos;s Create Something{" "}
                  <span className="text-[#D4B58E]">Beautiful</span>{" "}
                  <span className="whitespace-nowrap">Together</span>
                </h1>

                <p className="text-[14.5px] sm:text-[15px] text-[#DFD9CF]/85 font-light leading-relaxed max-w-md">
                  Have a project in mind? We&apos;d love to hear from you. Get in touch with our
                  team for expert advice and personalized solutions.
                </p>
              </div>

              {/* Contact Rows with Minimal Gold Icons */}
              <div className="space-y-3.5">
                {/* Phone */}
                <a
                  href={telHref}
                  className="group flex items-center gap-4 min-h-[44px] text-left transition-colors"
                >
                  <div className="w-10 h-10 rounded-full border border-[#D4B58E]/40 bg-[#1B1612]/70 flex items-center justify-center shrink-0 text-[#D4B58E] group-hover:border-[#D4B58E] group-hover:bg-[#D4B58E]/15 transition-colors">
                    <Phone className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#FAF8F5] group-hover:text-[#D4B58E] transition-colors leading-snug">
                      {displayPhone}
                    </p>
                    <p className="text-xs text-[#9E9388] font-light leading-snug mt-0.5">Call Us</p>
                  </div>
                </a>

                {/* WhatsApp */}
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 min-h-[44px] text-left transition-colors"
                >
                  <div className="w-10 h-10 rounded-full border border-[#D4B58E]/40 bg-[#1B1612]/70 flex items-center justify-center shrink-0 text-[#D4B58E] group-hover:border-[#D4B58E] group-hover:bg-[#D4B58E]/15 transition-colors">
                    <MessageCircle className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#FAF8F5] group-hover:text-[#D4B58E] transition-colors leading-snug">
                      Chat on WhatsApp ({displayPhone})
                    </p>
                    <p className="text-xs text-[#9E9388] font-light leading-snug mt-0.5">Quick Response</p>
                  </div>
                </a>

                {/* Email */}
                <a
                  href={`mailto:${emailAddress}`}
                  className="group flex items-center gap-4 min-h-[44px] text-left transition-colors"
                >
                  <div className="w-10 h-10 rounded-full border border-[#D4B58E]/40 bg-[#1B1612]/70 flex items-center justify-center shrink-0 text-[#D4B58E] group-hover:border-[#D4B58E] group-hover:bg-[#D4B58E]/15 transition-colors">
                    <Mail className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#FAF8F5] group-hover:text-[#D4B58E] transition-colors break-all leading-snug">
                      {emailAddress}
                    </p>
                    <p className="text-xs text-[#9E9388] font-light leading-snug mt-0.5">Drop us an Email</p>
                  </div>
                </a>

                {/* Studio Location */}
                <div className="flex items-center gap-4 min-h-[44px]">
                  <div className="w-10 h-10 rounded-full border border-[#D4B58E]/40 bg-[#1B1612]/70 flex items-center justify-center shrink-0 text-[#D4B58E]">
                    <MapPin className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
                  </div>
                  <address className="not-italic min-w-0">
                    <p className="text-sm font-medium text-[#FAF8F5] leading-snug">
                      {settings.address_line1}
                    </p>
                    <p className="text-xs text-[#9E9388] font-light leading-snug mt-0.5">
                      {settings.city}, {settings.state} {settings.postal_code},{" "}
                      {settings.country} &bull; Visit Our Studio
                    </p>
                  </address>
                </div>
              </div>

              {/* Outlined Google Maps CTA */}
              <div className="pt-1">
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 h-11 px-6 rounded-full border border-[#D4B58E]/65 hover:bg-[#D4B58E] text-[#FAF8F5] hover:text-[#171615] font-sans text-xs font-medium tracking-[0.06em] transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.3)]"
                >
                  <span>Find Us on Google Maps</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D4B58E] group-hover:text-[#171615] transition-all duration-200 group-hover:translate-x-1" />
                </a>
              </div>
            </div>

            {/* RIGHT — Glassmorphism Enquiry Form */}
            <div className="lg:col-span-7">
              <ProjectEnquiryForm />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
