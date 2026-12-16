import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { House, ArrowRight, ExternalLink, MapPin } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FinalCTA } from "@/components/FinalCTA";
import { Reveal, RevealImage } from "@/components/ScrollReveal";
import { BRAND, PHILOSOPHY_POINTS, PROCESS_STEPS } from "@/data/content";
import { buildBreadcrumbSchema } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Our Interior & Architecture Studio in Bengaluru",
  description:
    "Discover DESIGN TEMPTATION, a Bengaluru interior design and architecture studio delivering residential serenity, bespoke joinery, and turnkey execution.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Our Interior & Architecture Studio in Bengaluru | DESIGN TEMPTATION",
    description:
      "A Bengaluru interior design and architecture practice dedicated to residential serenity, architectural discipline, and tactile honesty.",
    url: "/about",
    images: [
      {
        url: "/images/studio/studio-atelier.jpg",
        width: 1600,
        height: 900,
        alt: "DESIGN TEMPTATION Atelier & Material Archive in Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Our Interior & Architecture Studio in Bengaluru | DESIGN TEMPTATION",
    description:
      "A Bengaluru interior design and architecture practice dedicated to residential serenity, architectural discipline, and tactile honesty.",
    images: ["/images/studio/studio-atelier.jpg"],
  },
};

const STUDIO_STATS = [
  { value: "100+", label: "Projects", detail: "Residential & commercial commissions delivered" },
  { value: "5+", label: "Years", detail: "Of architectural & interior practice" },
  { value: "50+", label: "Clients", detail: "Homeowners and businesses served" },
  { value: "10+", label: "Design Concepts", detail: "Tailored material & spatial languages" },
];

export default function AboutPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#171615]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Header />

      <main className="flex-1 pt-[68px] sm:pt-[72px]">
        {/* ============================================================ */}
        {/* 1. EDITORIAL HERO                                            */}
        {/* ============================================================ */}
        <section className="relative min-h-[72vh] sm:min-h-[78vh] flex items-end bg-[#12100E] text-[#FAF8F5] overflow-hidden">
          <Image
            src="/images/studio/studio-atelier.jpg"
            alt="DESIGN TEMPTATION design studio atelier, material archive and spatial drawings"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-70"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#12100E] via-[#12100E]/55 to-[#12100E]/45"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24 space-y-6">
            <div className="flex items-center justify-start">
              <Link
                href="/"
                aria-label="Go to homepage"
                title="Go to homepage"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D4B58E]/35 bg-[#12100E]/40 backdrop-blur-sm text-[#D4B58E] hover:text-[#FAF8F5] hover:border-[#D4B58E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#12100E]"
              >
                <House className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </Link>
            </div>

            <div className="max-w-3xl space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-8 h-px bg-[#C5A880]" aria-hidden="true" />
                <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#D4B58E] font-medium">
                  The Atelier Story
                </p>
              </div>

              <h1 className="font-serif text-4xl sm:text-6xl lg:text-[68px] font-light leading-[1.06] tracking-tight text-[#FAF8F5]">
                Designing Spaces of
                <br />
                <span className="italic text-[#D4B58E]">Quiet Permanence.</span>
              </h1>

              <p className="max-w-2xl text-[15px] sm:text-lg text-[#DFD9CF]/90 font-light leading-relaxed pt-1">
                {BRAND.name} is an interior architecture and design practice in Bengaluru shaping
                private residences and commercial environments through natural light, tactile
                materiality, and disciplined execution.
              </p>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 2. STUDIO INTRODUCTION & PROJECT IMAGERY                     */}
        {/* ============================================================ */}
        <section className="py-16 sm:py-24 lg:py-28 bg-[#FAF8F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <Reveal className="lg:col-span-5 space-y-6">
              <div className="space-y-2.5">
                <p className="text-[11px] font-sans tracking-[0.28em] uppercase text-[#C5A880] font-medium">
                  Studio Introduction
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-light leading-[1.15] text-[#171615]">
                  Architectural Rigor Meets Tactile Warmth
                </h2>
              </div>

              <div className="space-y-4 text-[15px] sm:text-base text-[#5A5752] font-light leading-relaxed">
                <p>
                  Founded in Bengaluru, {BRAND.name} approaches every space as a composed architectural
                  volume rather than a collection of surface finishes. We study how morning light
                  travels across timber joinery, how stone grounds a room, and how intuitive
                  circulation brings calm to everyday living.
                </p>
                <p>
                  From initial spatial planning and 3D visualization to bespoke millwork detailing
                  and turnkey site supervision, our team maintains singular accountability so the
                  built reality honors the original design intent.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link href="/projects" className="btn-primary group">
                  <span>Explore Selected Works</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] font-medium text-[#171615] hover:text-[#C5A880] transition-colors py-2"
                >
                  <span>Our Disciplines</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6 items-end">
              <RevealImage className="sm:col-span-7">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECE7DF]">
                  <Image
                    src="/images/projects/chevron-walnut-06.jpg"
                    alt="Geometric chevron walnut feature wall with warm perimeter lighting"
                    fill
                    sizes="(max-width: 640px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
              </RevealImage>

              <RevealImage delay={0.1} className="sm:col-span-5">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECE7DF]">
                  <Image
                    src="/images/projects/japandi-oak-05.jpg"
                    alt="Vertical slat light oak media wall in a serene Japandi residence"
                    fill
                    sizes="(max-width: 640px) 100vw, 28vw"
                    className="object-cover"
                  />
                </div>
              </RevealImage>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. STUDIO STATISTICS                                         */}
        {/* ============================================================ */}
        <section className="py-14 sm:py-20 bg-[#171615] text-[#FAF8F5] border-y border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
              {STUDIO_STATS.map((stat, idx) => (
                <Reveal
                  key={stat.label}
                  delay={idx * 0.06}
                  className="space-y-2 border-l border-[#C5A880]/30 pl-5 sm:pl-6"
                >
                  <p className="font-serif text-4xl sm:text-5xl font-light text-[#D4B58E] tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-xs uppercase tracking-[0.22em] text-[#FAF8F5] font-medium">
                    {stat.label}
                  </p>
                  <p className="text-xs sm:text-[13px] text-[#9E9388] font-light leading-relaxed">
                    {stat.detail}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. BRAND PHILOSOPHY & DESIGN APPROACH                        */}
        {/* ============================================================ */}
        <section className="py-16 sm:py-24 lg:py-28 bg-[#FAF8F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-14 sm:space-y-16">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#ECE7DF] pb-8">
              <div className="space-y-2.5 max-w-2xl">
                <p className="text-[11px] font-sans tracking-[0.28em] uppercase text-[#C5A880] font-medium">
                  Design Philosophy
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-[#171615]">
                  Four Pillars of Our Craft
                </h2>
              </div>
              <p className="max-w-md text-sm sm:text-[15px] text-[#5A5752] font-light leading-relaxed">
                Quiet luxury is not an aesthetic veneer; it is the natural consequence of
                purposeful proportion, honest textures, and functional integrity.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {PHILOSOPHY_POINTS.map((point, idx) => (
                <Reveal
                  key={point.number}
                  delay={idx * 0.06}
                  className="p-7 sm:p-9 bg-white border border-[#ECE7DF] space-y-4 transition-colors duration-300 hover:border-[#C5A880]/60"
                >
                  <div className="flex items-center justify-between border-b border-[#ECE7DF] pb-3.5">
                    <span className="text-[11px] font-sans tracking-[0.25em] uppercase text-[#C5A880] font-medium">
                      {point.title}
                    </span>
                    <span className="font-mono text-xs text-[#8C877E] tracking-widest">
                      {point.number}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl sm:text-[26px] font-light text-[#171615]">
                    {point.subtitle}
                  </h3>
                  <p className="text-sm text-[#5A5752] font-light leading-relaxed">
                    {point.description}
                  </p>
                </Reveal>
              ))}
            </div>

            {/* Integrated Project Materiality Feature */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4">
              <RevealImage className="lg:col-span-7 relative aspect-[16/10] w-full overflow-hidden bg-[#ECE7DF]">
                <Image
                  src="/images/projects/cerulean-walnut-02.jpg"
                  alt="Custom modular kitchen pairing warm walnut cabinetry with stone countertops"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
              </RevealImage>

              <Reveal className="lg:col-span-5 space-y-4 lg:pl-4">
                <p className="text-[11px] font-sans tracking-[0.28em] uppercase text-[#8C877E] font-medium">
                  Material &amp; Execution Discipline
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#171615] leading-snug">
                  Designed for Everyday Rituals, Built to Age Gracefully
                </h3>
                <p className="text-sm sm:text-[15px] text-[#5A5752] font-light leading-relaxed">
                  Every commission balances architectural clarity with ergonomic practicality—from
                  custom acoustic timber paneling and concealed lighting reveals to precision
                  modular kitchens and bespoke wardrobe systems tailored to how you live.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. OUR PROCESS                                               */}
        {/* ============================================================ */}
        <section className="py-16 sm:py-24 bg-[#F4F1EA] border-y border-[#ECE7DF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-12 sm:space-y-14">
            <Reveal className="max-w-2xl space-y-3">
              <p className="text-[11px] font-sans tracking-[0.28em] uppercase text-[#C5A880] font-medium">
                Methodology
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-[#171615]">
                From Dialogue to Handover
              </h2>
              <p className="text-sm sm:text-base text-[#5A5752] font-light leading-relaxed">
                A transparent, four-stage architectural workflow guiding your commission from
                initial brief through final site completion.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {PROCESS_STEPS.map((item, idx) => (
                <Reveal
                  key={item.step}
                  delay={idx * 0.07}
                  className="bg-[#FAF8F5] border border-[#ECE7DF] p-6 sm:p-7 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-3xl font-light text-[#C5A880]">
                        {item.step}
                      </span>
                      <span className="w-8 h-px bg-[#D4B58E]/60" aria-hidden="true" />
                    </div>
                    <h3 className="text-xs font-sans tracking-[0.22em] uppercase text-[#171615] font-semibold">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#5A5752] font-light leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 6. STUDIO ATELIER LOCATION                                   */}
        {/* ============================================================ */}
        <section className="py-16 sm:py-24 bg-[#FAF8F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <Reveal className="lg:col-span-6 space-y-6">
              <div className="space-y-2.5">
                <p className="text-[11px] font-sans tracking-[0.28em] uppercase text-[#C5A880] font-medium">
                  Visit the Studio
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#171615]">
                  Our Bengaluru Atelier
                </h2>
                <p className="text-sm sm:text-[15px] text-[#5A5752] font-light leading-relaxed max-w-lg">
                  Private consultations are held by appointment at our studio and material library
                  in Bengaluru.
                </p>
              </div>

              <div className="p-7 sm:p-8 bg-white border border-[#ECE7DF] space-y-5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8C877E]">
                  <MapPin className="w-4 h-4 stroke-[1.5] text-[#C5A880]" aria-hidden="true" />
                  <span>{BRAND.name} — {BRAND.tagline}</span>
                </div>

                <address className="not-italic text-sm sm:text-base text-[#32302D] font-light leading-relaxed border-t border-[#ECE7DF] pt-4">
                  <p className="font-normal text-[#171615]">{BRAND.address.street}, {BRAND.address.locality}</p>
                  <p>{BRAND.address.city}, {BRAND.address.state} {BRAND.address.postalCode}</p>
                  <p>{BRAND.address.country}</p>
                </address>

                <div className="pt-1">
                  <a
                    href={BRAND.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary group"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View on Google Maps</span>
                  </a>
                </div>
              </div>
            </Reveal>

            <RevealImage className="lg:col-span-6 relative aspect-[4/3] w-full overflow-hidden bg-[#ECE7DF]">
              <Image
                src="/images/transformation/transformation-after.jpg"
                alt="Completed living space crafted by DESIGN TEMPTATION"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </RevealImage>
          </div>
        </section>
      </main>

      <FinalCTA />
      <Footer />
    </div>
  );
}
