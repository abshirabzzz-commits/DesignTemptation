"use client";

import React, { useRef, useCallback } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { HeroConsultationForm } from "./HeroConsultationForm";

const HERO_SLIDE = {
  id: "slide-01",
  eyebrow: "DESIGN • PLAN • TRANSFORM",
  titleLine1: "Timeless Spaces,",
  titleLine2: "Thoughtful Living",
  description:
    "Crafting elegant interiors and inspiring architecture for a better tomorrow.",
  image: "/images/hero/hero-cinematic.jpg",
  alt: "Luxury architectural interior living room with panoramic greenery, low sectional sofa, and warm ambient lighting",
  ctaText: "Explore Our Work",
} as const;

export function Hero() {
  const trackRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const scrollToSection = useCallback(
    (sectionId: string, e?: React.MouseEvent) => {
      if (e) e.preventDefault();
      const targetElement = document.getElementById(sectionId);
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: shouldReduceMotion ? "auto" : "smooth",
        });
      }
    },
    [shouldReduceMotion]
  );

  return (
    <section
      id="hero-showcase"
      aria-label="Design Temptation Studio Hero Showcase"
      className="relative w-full bg-[#121110]"
    >
      {/* Preserve existing hero scroll height & visual scale */}
      <div
        ref={trackRef}
        className="relative w-full h-[175vh] sm:h-[200vh] bg-[#121110]"
      >
        {/* Sticky Hero Viewport Stage */}
        <div className="sticky top-0 w-full h-[100svh] min-h-[100svh] sm:min-h-[640px] flex items-center overflow-hidden bg-[#121110] text-[#FAF8F5] select-none">
          {/* 1. Background Image & Cinematic Scrim */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 scale-100">
              <Image
                src={HERO_SLIDE.image}
                alt={HERO_SLIDE.alt}
                fill
                priority
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>

            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-[#121110]/85 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/50 sm:via-50% sm:to-black/25 z-10 pointer-events-none" />
            <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-black/80 via-black/30 to-transparent z-10 pointer-events-none" />
            <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#121110]/90 via-[#121110]/30 to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-0 bg-radial-[circle_at_70%_40%] from-transparent via-black/20 to-black/50 z-10 pointer-events-none" />
          </div>

          {/* 2. Hero Content + Desktop Consultation Form */}
          <div className="relative z-30 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-18 sm:pt-20 pb-20 sm:pb-16 flex flex-col justify-center h-full pointer-events-none">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center w-full">
              <div className="lg:col-span-7 relative w-full flex items-center">
                <motion.div
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.05 : 0.55,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="w-full text-center sm:text-left flex flex-col items-center sm:items-start space-y-3.5 sm:space-y-5 pointer-events-auto"
                >
                  {/* Eyebrow Kicker */}
                  <div className="flex items-center gap-2">
                    <span className="font-sans text-[11.5px] sm:text-[12px] font-bold sm:font-semibold tracking-[0.22em] sm:tracking-[0.28em] uppercase text-[#D4B58E] sm:text-[#C5A880] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                      {HERO_SLIDE.eyebrow}
                    </span>
                  </div>

                  {/* Editorial Headline */}
                  <h1 className="font-serif text-[38px] min-[375px]:text-[40px] min-[390px]:text-[43px] min-[430px]:text-[46px] sm:text-[54px] md:text-[62px] lg:text-[64px] xl:text-[74px] font-normal sm:font-light tracking-[-0.015em] sm:tracking-[-0.025em] leading-[1.03] sm:leading-[1.06] text-[#FAF8F5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)]">
                    <span className="block">{HERO_SLIDE.titleLine1}</span>
                    <span className="block text-[#FAF8F5]">
                      {HERO_SLIDE.titleLine2}
                    </span>
                  </h1>

                  {/* Supporting Subtitle */}
                  <p className="w-full max-w-[320px] min-[375px]:max-w-[340px] min-[430px]:max-w-[375px] sm:max-w-lg lg:max-w-xl font-sans text-[14.5px] min-[390px]:text-[15px] sm:text-[16px] md:text-[17px] text-[#F2ECE3] sm:text-[#DFD9CF] font-medium sm:font-light leading-[1.55] sm:leading-relaxed tracking-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                    {HERO_SLIDE.description}
                  </p>

                  {/* Dual CTA Cluster */}
                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 pt-3 w-full sm:w-fit">
                    <a
                      href="#projects"
                      onClick={(e) => scrollToSection("projects", e)}
                      className="group relative inline-flex items-center justify-center gap-2.5 h-[46px] sm:h-[48px] w-full max-w-[280px] sm:w-auto px-6 sm:px-7 rounded-full bg-[#C5A880] hover:bg-[#D4B58E] active:scale-[0.985] text-[#171615] font-sans text-[12px] sm:text-[12.5px] font-semibold tracking-[0.13em] sm:tracking-[0.14em] uppercase transition-all duration-300 shadow-[0_4px_20px_rgba(197,168,128,0.28)] hover:shadow-[0_6px_28px_rgba(197,168,128,0.4)] cursor-pointer"
                    >
                      <span>{HERO_SLIDE.ctaText}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </a>

                    <a
                      href="#process"
                      onClick={(e) => scrollToSection("process", e)}
                      className="group relative inline-flex items-center justify-center gap-2.5 h-[46px] sm:h-[48px] w-full max-w-[280px] sm:w-auto px-6 rounded-full border border-white/35 hover:border-white/70 bg-white/12 sm:bg-white/10 hover:bg-white/20 backdrop-blur-md text-[#FAF8F5] hover:text-white font-sans text-[12px] sm:text-[12.5px] font-medium tracking-[0.13em] sm:tracking-[0.14em] uppercase transition-all duration-300 active:scale-[0.985] cursor-pointer shadow-sm"
                    >
                      <span>Discover Our Approach</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 text-white/80 group-hover:text-white" />
                    </a>
                  </div>
                </motion.div>
              </div>

              {/* Desktop Consultation Form (Always visible on the first & only slide) */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.05 : 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="hidden lg:block lg:col-span-5 pointer-events-auto"
              >
                <HeroConsultationForm idPrefix="hero-desktop" />
              </motion.div>
            </div>
          </div>

          {/* 3. Bottom-Left Scroll Prompt */}
          <div className="absolute bottom-5 sm:bottom-10 left-5 sm:left-8 lg:left-12 z-30 flex items-center gap-3 text-[#DFD9CF] pointer-events-auto">
            <button
              type="button"
              onClick={() => scrollToSection("projects")}
              aria-label="Scroll to explore selected projects"
              className="group flex items-center gap-3 text-left focus:outline-none cursor-pointer"
            >
              <div className="w-[18px] h-[30px] rounded-full border border-white/40 group-hover:border-[#C5A880] flex justify-center pt-1.5 transition-colors duration-200">
                <motion.div
                  animate={shouldReduceMotion ? {} : { y: [0, 8, 0] }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.8,
                    ease: "easeInOut",
                  }}
                  className="w-[2.5px] h-[5px] bg-white/80 rounded-full group-hover:bg-[#C5A880] transition-colors duration-200"
                />
              </div>
              <span className="text-[11px] sm:text-[12px] font-sans font-light tracking-[0.2em] uppercase text-[#DFD9CF] group-hover:text-white transition-colors duration-200">
                Scroll to explore
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Consultation Form (Always visible below sticky hero stage) */}
      <div
        id="hero-consultation-mobile"
        className="lg:hidden bg-[#121110] px-4 sm:px-8 py-10 sm:py-12 border-t border-white/10"
      >
        <div className="max-w-lg mx-auto">
          <HeroConsultationForm idPrefix="hero-mobile" />
        </div>
      </div>
    </section>
  );
}

export default Hero;
