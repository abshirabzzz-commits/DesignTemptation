"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal, RevealMask, ParallaxFrame } from "./ScrollReveal";

export function AboutPreview() {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="studio" className="py-12 sm:py-18 lg:py-20 bg-[#FAF8F5] border-y border-[#ECE7DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-14 items-center">
          {/* Left: Studio / Atelier Image with cinematic mask reveal + subtle desktop parallax */}
          <RevealMask className="lg:col-span-6 relative aspect-[16/11] min-h-[220px] w-full overflow-hidden bg-[#ECE7DF] border border-[#ECE7DF]">
            {!imageError ? (
              <ParallaxFrame className="w-full h-full relative" offset={14}>
                <Image
                  src="/images/studio/studio-atelier.jpg"
                  alt="DESIGN TEMPTATION interior studio atelier and materiality archives"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-1000 ease-out hover:scale-[1.02]"
                  onError={() => setImageError(true)}
                />
              </ParallaxFrame>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#F4F1EA]">
                <span className="text-[10px] font-sans tracking-[0.24em] uppercase text-[#8C877E]">
                  Studio Atelier
                </span>
                <span className="font-serif text-lg text-[#171615] font-light pt-1">
                  Materiality &amp; Architectural Archives
                </span>
              </div>
            )}
          </RevealMask>

          {/* Right: Short Editorial Studio Teaser */}
          <Reveal delay={0.1} className="lg:col-span-6 space-y-3 sm:space-y-5 lg:pl-4">
            <p className="text-xs sm:text-[11px] font-sans tracking-[0.22em] sm:tracking-[0.28em] uppercase text-[#8C877E] font-medium">
              DESIGN TEMPTATION
            </p>

            <h2 className="font-serif text-[26px] sm:text-3xl lg:text-4xl font-light text-[#171615] leading-[1.18] sm:leading-[1.2] tracking-tight">
              Thoughtful interiors and architecture shaped around how you live.
            </h2>

            <p className="text-[14.5px] sm:text-base text-[#5A5752] font-light leading-relaxed max-w-lg">
              Founded on architectural discipline, DESIGN TEMPTATION crafts bespoke private residences
              and curated environments through natural diurnal light, enduring materiality, and spatial clarity.
            </p>

            <div className="pt-1 sm:pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-[13px] sm:text-xs uppercase tracking-[0.16em] font-semibold sm:font-medium text-[#171615] hover:text-[#5A5752] transition-colors py-1.5 min-h-[42px] sm:min-h-0 group"
              >
                <span>Discover Our Studio</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
