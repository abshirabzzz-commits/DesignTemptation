import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { House, ArrowRight, Check } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Reveal, RevealImage } from "@/components/ScrollReveal";
import { SERVICES } from "@/data/content";
import { getDjangoBaseUrl } from "@/lib/api";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/site";
import { ServiceItem } from "@/types";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Interior Design, Architecture & Turnkey Services in Bengaluru",
  description:
    "Explore residential interior design, commercial environments, architecture, and turnkey execution services in Bengaluru by DESIGN TEMPTATION.",
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: "Interior Design, Architecture & Turnkey Services in Bengaluru | DESIGN TEMPTATION",
    description:
      "Explore residential interior design, commercial environments, architecture, and turnkey execution services in Bengaluru by DESIGN TEMPTATION.",
    url: "/services",
    images: [
      {
        url: "/images/services/service-residential.jpg",
        width: 1600,
        height: 1100,
        alt: "DESIGN TEMPTATION Interior Design & Architecture Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interior Design, Architecture & Turnkey Services in Bengaluru | DESIGN TEMPTATION",
    description:
      "Explore residential interior design, commercial environments, architecture, and turnkey execution services in Bengaluru by DESIGN TEMPTATION.",
    images: ["/images/services/service-residential.jpg"],
  },
};

async function getLiveServices(): Promise<ServiceItem[]> {
  try {
    const baseUrl = getDjangoBaseUrl();
    const res = await fetch(`${baseUrl}/api/services/?active=true`, { next: { revalidate: 30 } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data.map((s: any) => ({
          id: String(s.id),
          slug: s.slug,
          title: s.title,
          subtitle: s.subtitle || "",
          description: s.description,
          image: s.image,
          imageAlt: s.title,
          disciplines: s.disciplines || [],
        }));
      }
    }
  } catch {
    // fallback
  }
  return SERVICES;
}

export default async function ServicesPage() {
  const services = await getLiveServices();

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ]);

  const servicesSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "DESIGN TEMPTATION Interior Design & Architecture Services",
    itemListElement: services.map((service, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: service.title,
        description: service.description || service.subtitle,
        serviceType: service.title,
        provider: {
          "@type": "Organization",
          name: "DESIGN TEMPTATION",
          url: SITE_URL,
        },
        areaServed: {
          "@type": "City",
          name: "Bengaluru",
        },
        url: `${SITE_URL}/services#${service.slug}`,
      },
    })),
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#171615]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbSchema, servicesSchema]) }}
      />
      <Header />

      <main className="flex-1 pt-[68px] sm:pt-[72px] overflow-x-clip">
        {/* ============================================================ */}
        {/* 1. EDITORIAL HEADER                                          */}
        {/* ============================================================ */}
        <section className="pt-12 sm:pt-16 lg:pt-20 pb-12 sm:pb-16 bg-[#FAF8F5] border-b border-[#ECE7DF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
            <div className="flex items-center justify-start">
              <Link
                href="/"
                aria-label="Go to homepage"
                title="Go to homepage"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#DFD9CF] bg-white/80 text-[#5A5752] hover:text-[#171615] hover:border-[#C5A880] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171615] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]"
              >
                <House className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-px bg-[#C5A880]" aria-hidden="true" />
                  <p className="text-[11px] font-sans tracking-[0.28em] uppercase text-[#C5A880] font-medium">
                    Atelier Disciplines
                  </p>
                </div>

                <h1 className="font-serif text-4xl sm:text-6xl lg:text-[64px] text-[#171615] font-light leading-[1.06] tracking-tight">
                  Design &amp; Architecture
                  <br />
                  <span className="italic font-normal text-[#8C7A65]">for Every Space.</span>
                </h1>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <p className="text-sm sm:text-[15px] text-[#5A5752] font-light leading-relaxed">
                  Multidisciplinary practice encompassing residential interiors, commercial spaces,
                  ground-up architecture, and turnkey site execution.
                </p>

                {/* Quick Jump Anchors */}
                <nav aria-label="Service disciplines" className="flex flex-wrap gap-2">
                  {services.map((s, idx) => (
                    <a
                      key={s.id}
                      href={`#${s.slug}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] bg-white border border-[#ECE7DF] text-[#32302D] hover:border-[#C5A880] hover:text-[#171615] transition-colors"
                    >
                      <span className="font-mono text-[10px] text-[#C5A880]">0{idx + 1}</span>
                      <span>{s.title}</span>
                    </a>
                  ))}
                </nav>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 2. ALTERNATING EDITORIAL SERVICE CHAPTERS                    */}
        {/* ============================================================ */}
        <div>
          {services.map((service, idx) => {
            const isEven = idx % 2 === 0;
            const isTinted = idx % 2 === 1;

            return (
              <section
                key={service.id}
                id={service.slug}
                className={`py-16 sm:py-22 lg:py-26 border-b border-[#ECE7DF] scroll-mt-20 ${
                  isTinted ? "bg-[#F4F1EA]" : "bg-[#FAF8F5]"
                }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
                  {/* Editorial Image Column — varied proportions per chapter */}
                  <RevealImage
                    className={`group relative overflow-hidden bg-[#ECE7DF] shadow-[0_16px_48px_rgba(23,22,21,0.06)] ${
                      isEven
                        ? "lg:col-span-7 aspect-[16/11]"
                        : "lg:col-span-6 lg:order-2 aspect-[5/4]"
                    }`}
                  >
                    <Image
                      src={service.image}
                      alt={service.imageAlt || service.title}
                      fill
                      sizes={
                        isEven
                          ? "(max-width: 1024px) 100vw, 58vw"
                          : "(max-width: 1024px) 100vw, 50vw"
                      }
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none"
                      aria-hidden="true"
                    />
                  </RevealImage>

                  {/* Editorial Narrative Column */}
                  <Reveal
                    delay={0.08}
                    className={`space-y-6 ${
                      isEven ? "lg:col-span-5 lg:pl-2" : "lg:col-span-6 lg:order-1 lg:pr-6"
                    }`}
                  >
                    <div className="space-y-3">
                      {service.subtitle && (
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-px bg-[#C5A880]" aria-hidden="true" />
                          <p className="text-[11px] font-sans tracking-[0.24em] uppercase text-[#C5A880] font-medium">
                            {service.subtitle}
                          </p>
                        </div>
                      )}
                      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-[#171615] font-light leading-[1.12]">
                        {service.title}
                      </h2>
                    </div>

                    <p className="text-[15px] sm:text-base text-[#5A5752] font-light leading-relaxed">
                      {service.description}
                    </p>

                    {service.disciplines && service.disciplines.length > 0 && (
                      <div className="pt-4 border-t border-[#DFD9CF]/80 space-y-3">
                        <p className="text-[10.5px] font-sans tracking-[0.22em] uppercase text-[#8C877E] font-medium">
                          Key Service Inclusions
                        </p>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-[13px] text-[#32302D]">
                          {service.disciplines.map((d) => (
                            <li key={d} className="flex items-start gap-2.5">
                              <Check
                                className="w-3.5 h-3.5 text-[#C5A880] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span className="font-light leading-snug">{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="pt-3 flex flex-wrap items-center gap-4">
                      <Link
                        href="/contact"
                        className="btn-primary group !whitespace-normal !h-auto py-3 text-center max-w-full"
                      >
                        <span>Enquire About {service.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </Reveal>
                </div>
              </section>
            );
          })}
        </div>

        {/* ============================================================ */}
        {/* 3. BESPOKE COMMISSIONING CTA                                 */}
        {/* ============================================================ */}
        <section className="py-16 sm:py-24 bg-[#171615] text-[#FAF8F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="w-8 h-px bg-[#C5A880]" aria-hidden="true" />
                <p className="text-[11px] font-sans tracking-[0.28em] uppercase text-[#C5A880] font-medium">
                  Tailored Scope
                </p>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#FAF8F5] leading-snug">
                Looking for a bespoke architectural &amp; interior scope?
              </h2>
              <p className="text-sm sm:text-base text-[#9E9388] font-light leading-relaxed">
                Our studio handles custom residential and commercial commissions combining spatial
                architecture, bespoke joinery, and end-to-end execution.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#C5A880] text-[#171615] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4B58E] transition-colors"
              >
                <span>Commence a Dialogue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/projects"
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full border border-white/20 text-[#FAF8F5] text-xs uppercase tracking-[0.16em] font-medium hover:border-[#C5A880] hover:text-[#D4B58E] transition-colors"
              >
                <span>View Portfolio</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
