"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal, ParallaxFrame } from "./ScrollReveal";

export function FinalCTA() {
  return (
    <section id="contact" className="relative py-12 sm:py-20 lg:py-24 overflow-hidden overflow-x-clip bg-[#171615] text-[#FAF8F5]">
      {/* Background Atmosphere Image with Subtle Desktop Parallax & Editorial Overlay */}
      <ParallaxFrame className="absolute inset-0 z-0 overflow-hidden" offset={14}>
        <Image
          src="/images/cta/cta-atmosphere.jpg"
          alt="Serene living space with textured materials and afternoon sunlight"
          fill
          loading="lazy"
          sizes="100vw"
          className="object-cover object-center scale-[1.01]"
        />
        <div className="absolute inset-0 bg-[#171615]/80 backdrop-blur-[1px]" />
      </ParallaxFrame>

      <Reveal className="relative z-10 max-w-3xl mx-auto px-4 sm:px-8 text-center space-y-4 sm:space-y-6">
        <h2 className="font-serif text-[28px] sm:text-4xl lg:text-5xl font-light tracking-tight text-[#FAF8F5]">
          Have a project in mind?
        </h2>

        <p className="max-w-md mx-auto text-[14.5px] sm:text-base text-[#DFD9CF]/85 font-light leading-relaxed">
          Let&apos;s create something thoughtful together.
        </p>

        <div className="pt-1 sm:pt-2">
          <Link
            href="/contact"
            className="btn-primary-light group shadow-sm w-full max-w-[290px] sm:w-auto !h-[48px] sm:!h-[44px] text-[14px] sm:text-xs font-semibold tracking-[0.16em] justify-center mx-auto"
          >
            <span>START A PROJECT</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <p className="text-xs sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#DFD9CF]/60 pt-1">
          Bengaluru Atelier • Interiors &amp; Architecture
        </p>
      </Reveal>
    </section>
  );
}
