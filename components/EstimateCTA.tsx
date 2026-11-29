"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight, Download } from "lucide-react";
import { useDesignGuide } from "./DesignGuideProvider";
import { Reveal } from "./ScrollReveal";

export function EstimateCTA() {
  const { openDesignGuide } = useDesignGuide();

  return (
    <section className="py-12 sm:py-18 lg:py-20 bg-[#FAF8F5] border-t border-[#ECE7DF]">
      <Reveal className="max-w-5xl mx-auto px-4 sm:px-8">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#231913] via-[#1A130F] to-[#120D0A] text-[#FAF8F5] p-6 sm:p-10 lg:p-12 border border-[#3D2E23] shadow-[0_24px_60px_-15px_rgba(20,13,9,0.35)]">
          {/* Architectural Background Image with Espresso Gradient Overlay */}
          <div className="absolute inset-0 z-0 pointer-events-none">
            <Image
              src="/images/hero/hero-main.jpg"
              alt="Architectural interior with warm walnut joinery and natural daylight"
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover object-center opacity-22 scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#140E0B]/95 via-[#1B130E]/88 to-[#120D0A]/80" />
            <div className="absolute -top-24 right-1/4 w-[420px] h-[300px] bg-radial from-[#C5A880]/15 via-[#8C7452]/5 to-transparent blur-2xl" />
          </div>

          {/* Subtle Inner Brass Hairline Accent */}
          <div className="absolute inset-2.5 border border-[#C5A880]/15 pointer-events-none z-10" />

          <div className="relative z-20 flex flex-col md:flex-row md:items-center justify-between gap-6 sm:gap-8">
            {/* Left Content */}
            <div className="max-w-xl space-y-2.5 sm:space-y-3.5">
              <div className="inline-flex items-center gap-2.5 text-[11px] tracking-[0.26em] uppercase text-[#C5A880] font-semibold">
                <span className="w-6 h-[1px] bg-[#C5A880]" />
                <span>Consultation &amp; Design Guide</span>
              </div>

              <h2 className="font-serif text-[30px] sm:text-4xl lg:text-[42px] font-light text-[#FAF8F5] tracking-tight leading-[1.12]">
                Let&apos;s Bring Your Vision to Life
              </h2>

              <p className="text-[15px] sm:text-[15.5px] text-[#DFD9CF]/85 font-light leading-relaxed max-w-lg">
                Every exceptional space begins with a conversation. Share your project requirements
                and receive a personalized interior design guide tailored to your space.
              </p>
            </div>

            {/* Right Action Button (Primary CTA) */}
            <div className="shrink-0 pt-1 md:pt-0">
              <button
                type="button"
                onClick={openDesignGuide}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-12 sm:h-[50px] px-7 rounded-full bg-[#C5A880] hover:bg-[#D4B58E] active:scale-[0.985] text-[#171615] font-sans text-xs font-semibold tracking-[0.14em] uppercase transition-all duration-300 shadow-[0_6px_24px_rgba(197,168,128,0.28)] hover:shadow-[0_10px_30px_rgba(197,168,128,0.42)] hover:-translate-y-0.5 cursor-pointer group"
              >
                <Download className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                <span>Download Design Guide</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
