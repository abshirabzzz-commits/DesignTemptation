"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { HeroConsultationForm } from "./HeroConsultationForm";

interface HeroSlide {
  id: string;
  number: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  description: string;
  image: string;
  alt: string;
  ctaText: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-01",
    number: "01",
    eyebrow: "DESIGN • PLAN • TRANSFORM",
    titleLine1: "Timeless Spaces,",
    titleLine2: "Thoughtful Living",
    description:
      "Crafting elegant interiors and inspiring architecture for a better tomorrow.",
    image: "/images/hero/hero-cinematic.jpg",
    alt: "Luxury architectural interior living room with panoramic greenery, low sectional sofa, and warm ambient lighting",
    ctaText: "Explore Our Work",
  },
  {
    id: "slide-02",
    number: "02",
    eyebrow: "ARCHITECTURE • VOLUMES • LIGHT",
    titleLine1: "Sculptural Volumes,",
    titleLine2: "Diurnal Harmony",
    description:
      "Tectonic concrete geometry and curated light wells orchestrating serene private sanctuaries.",
    image: "/images/projects/project-03-architectural.jpg",
    alt: "Modern architectural residence with dramatic light well and minimalist stone volumes",
    ctaText: "View Architecture",
  },
  {
    id: "slide-03",
    number: "03",
    eyebrow: "MATERIALITY • DETAIL • CRAFT",
    titleLine1: "Sanctuary Living,",
    titleLine2: "Enduring Grace",
    description:
      "Restrained palettes of honed travertine, fluted oak, and quiet luxury conceived around the way you live.",
    image: "/images/hero/hero-main.jpg",
    alt: "Double height living salon with limestone walls and warm oak joinery",
    ctaText: "Discover Villas",
  },
];

export function Hero() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Flag and timer to prevent scroll listener fighting during programmatic smooth scrolls
  const isProgrammaticScrollRef = useRef(false);
  const programmaticTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Scroll progression calculation with hysteresis to avoid threshold jitter & slide skipping
  useEffect(() => {
    let rafId: number;

    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        // If smooth scrolling triggered by pagination/button, let the animation finish
        if (isProgrammaticScrollRef.current) return;

        const track = trackRef.current;
        if (!track) return;

        const trackRect = track.getBoundingClientRect();
        const viewportHeight = window.innerHeight || 800;
        const scrollDistance = Math.max(1, track.offsetHeight - viewportHeight);
        const currentOffset = Math.max(0, -trackRect.top);
        const progress = Math.min(1, Math.max(0, currentOffset / scrollDistance));

        // Hysteresis-aware slide index resolution:
        // Slide 01 zone: progress < 0.33 (exit to 1 at 0.33, return from 1 at 0.28)
        // Slide 02 zone: 0.33 <= progress < 0.68 (wide stable dwell zone ~700px)
        // Slide 03 zone: progress >= 0.68 (exit to 2 at 0.68, return from 2 at 0.63)
        setCurrentSlideIndex((prevIndex) => {
          if (prevIndex === 0) {
            if (progress >= 0.33) return progress >= 0.68 ? 2 : 1;
            return 0;
          } else if (prevIndex === 1) {
            if (progress < 0.28) return 0;
            if (progress >= 0.68) return 2;
            return 1;
          } else {
            // prevIndex === 2
            if (progress < 0.63) return progress < 0.28 ? 0 : 1;
            return 2;
          }
        });
      });
    };

    // User manual interaction unlocks programmatic scroll immediately
    const handleUserInterrupt = () => {
      if (isProgrammaticScrollRef.current) {
        isProgrammaticScrollRef.current = false;
        if (programmaticTimerRef.current) {
          clearTimeout(programmaticTimerRef.current);
          programmaticTimerRef.current = null;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    window.addEventListener("wheel", handleUserInterrupt, { passive: true });
    window.addEventListener("touchmove", handleUserInterrupt, { passive: true });

    // Initial check
    handleScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      window.removeEventListener("wheel", handleUserInterrupt);
      window.removeEventListener("touchmove", handleUserInterrupt);
      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
    };
  }, []);

  // Synchronised Pagination Navigation: smoothly scrolls to target slide midpoint
  const navigateToSlide = useCallback((targetIndex: number) => {
    const track = trackRef.current;
    if (!track) return;

    const trackRect = track.getBoundingClientRect();
    const trackTop = window.scrollY + trackRect.top;
    const viewportHeight = window.innerHeight || 800;
    const scrollDistance = Math.max(1, track.offsetHeight - viewportHeight);

    // Target midpoints for each slide:
    // Slide 0: 0.00
    // Slide 1: 0.48 (centered safely in Slide 2's 0.28-0.68 dwell band)
    // Slide 2: 0.88 (well into Slide 3 before the unpinning point)
    const progressTargets = [0.0, 0.48, 0.88];
    const targetY = trackTop + scrollDistance * progressTargets[targetIndex];

    // Lock programmatic scroll listener updates to prevent fighting
    isProgrammaticScrollRef.current = true;
    if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);

    setCurrentSlideIndex(targetIndex);

    window.scrollTo({
      top: targetY,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });

    programmaticTimerRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, shouldReduceMotion ? 50 : 750);
  }, [shouldReduceMotion]);

  // Section smooth scroll helper
  const scrollToSection = useCallback(
    (sectionId: string, e?: React.MouseEvent) => {
      if (e) e.preventDefault();
      const targetElement = document.getElementById(sectionId);
      if (targetElement) {
        isProgrammaticScrollRef.current = true;
        if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);

        targetElement.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth" });

        programmaticTimerRef.current = setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, shouldReduceMotion ? 50 : 850);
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
      <div
        ref={trackRef}
        className="relative w-full h-[175vh] sm:h-[200vh] bg-[#121110]"
      >
      {/* =========================================================================
          STICKY HERO VIEWPORT STAGE (Pinned across the 3 scroll slides)
          ========================================================================= */}
      <div className="sticky top-0 w-full h-[100svh] min-h-[100svh] sm:min-h-[640px] flex items-center overflow-hidden bg-[#121110] text-[#FAF8F5] select-none">
        {/* =======================================================================
            1. CINEMATIC BACKGROUND SLIDES (Coordinated Crossfade & Scale)
            ======================================================================= */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          {HERO_SLIDES.map((slide, index) => {
            const isActive = currentSlideIndex === index;
            return (
              <div
                key={`bg-${slide.id}`}
                aria-hidden={!isActive}
                className={cn(
                  "absolute inset-0 transition-opacity ease-out",
                  shouldReduceMotion ? "duration-100" : "duration-700",
                  isActive ? "opacity-100 z-10" : "opacity-0 z-0"
                )}
              >
                <div
                  className={cn(
                    "absolute inset-0 will-change-transform",
                    shouldReduceMotion
                      ? "transition-none scale-100"
                      : "transition-transform duration-1000 ease-out",
                    isActive ? "scale-100" : "scale-105"
                  )}
                >
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    priority={index === 0}
                    sizes="100vw"
                    className="object-cover object-center"
                  />
                </div>
              </div>
            );
          })}

          {/* Warm Dark Cinematic Scrim & Gradients - shared and stable */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 via-45% to-transparent z-10 pointer-events-none" />
          <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-black/80 via-black/30 to-transparent z-10 pointer-events-none" />
          <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#121110]/90 via-[#121110]/30 to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-0 bg-radial-[circle_at_70%_40%] from-transparent via-black/20 to-black/50 z-10 pointer-events-none" />
        </div>

        {/* =======================================================================
            2. EDITORIAL HERO CONTENT LAYERS + DESKTOP CONSULTATION FORM
            ======================================================================= */}
        <div className="relative z-30 w-full max-w-7xl mx-auto pl-4 pr-11 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-14 sm:pb-16 flex flex-col justify-center h-full pointer-events-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center w-full">
            <div className="lg:col-span-7 relative w-full min-h-0 sm:min-h-[380px] flex items-center">
            {HERO_SLIDES.map((slide, index) => {
              const isActive = currentSlideIndex === index;
              return (
                <motion.div
                  key={slide.id}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: shouldReduceMotion ? 0 : isActive ? 0 : 10,
                  }}
                  transition={{
                    duration: shouldReduceMotion ? 0.05 : 0.55,
                    ease: [0.22, 1, 0.36, 1], // Smooth cubic ease-out
                  }}
                  className={cn(
                    "w-full text-center sm:text-left flex flex-col items-center sm:items-start space-y-4 sm:space-y-5 will-change-transform",
                    isActive
                      ? "relative z-20 pointer-events-auto"
                      : "absolute inset-0 z-10 pointer-events-none"
                  )}
                >
                  {/* 2A. Eyebrow Kicker */}
                  <div className="flex items-center gap-2">
                    <span className="font-sans text-[11px] sm:text-[12px] font-semibold tracking-[0.24em] sm:tracking-[0.28em] uppercase text-[#C5A880] drop-shadow-sm">
                      {slide.eyebrow}
                    </span>
                  </div>

                  {/* 2B. Large Cinematic Editorial Headline */}
                  <h1 className="font-serif text-[34px] min-[390px]:text-[40px] sm:text-[54px] md:text-[62px] lg:text-[64px] xl:text-[74px] font-light tracking-[-0.015em] sm:tracking-[-0.025em] leading-[1.05] text-[#FAF8F5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
                    <span className="block">{slide.titleLine1}</span>
                    <span className="block text-[#FAF8F5]">
                      {slide.titleLine2}
                    </span>
                  </h1>

                  {/* 2C. Refined Supporting Subtitle */}
                  <p className="w-full max-w-[330px] sm:max-w-lg lg:max-w-xl font-sans text-[13.5px] sm:text-[16px] md:text-[17px] text-[#DFD9CF] font-light leading-relaxed tracking-normal drop-shadow-sm">
                    {slide.description}
                  </p>

                  {/* 2D. Refined Dual CTA Cluster */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-4 pt-2 sm:pt-3 w-full sm:w-fit">
                    {/* Primary Pill Button ("Explore Our Work" / "View Architecture" / "Discover Villas" -> #projects) */}
                    <a
                      href="#projects"
                      onClick={(e) => scrollToSection("projects", e)}
                      className="group relative inline-flex items-center justify-center gap-2 sm:gap-2.5 h-[44px] sm:h-[48px] px-5 sm:px-7 rounded-full bg-[#C5A880] hover:bg-[#D4B58E] active:scale-[0.985] text-[#171615] font-sans text-[11px] sm:text-[12.5px] font-semibold tracking-[0.12em] sm:tracking-[0.14em] uppercase transition-all duration-300 shadow-[0_4px_20px_rgba(197,168,128,0.25)] hover:shadow-[0_6px_28px_rgba(197,168,128,0.4)] cursor-pointer"
                    >
                      <span>{slide.ctaText}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </a>

                    {/* Secondary Glass Pill Button ("Discover Our Approach →" -> #process) */}
                    <a
                      href="#process"
                      onClick={(e) => scrollToSection("process", e)}
                      className="group relative inline-flex items-center justify-center gap-2 sm:gap-2.5 h-[44px] sm:h-[48px] px-4 sm:px-6 rounded-full border border-white/30 hover:border-white/70 bg-white/10 hover:bg-white/20 backdrop-blur-md text-[#FAF8F5] hover:text-white font-sans text-[11px] sm:text-[12.5px] font-medium tracking-[0.12em] sm:tracking-[0.14em] uppercase transition-all duration-300 active:scale-[0.985] cursor-pointer shadow-sm"
                    >
                      <span>Discover Our Approach</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 text-white/80 group-hover:text-white" />
                    </a>
                  </div>
                </motion.div>
              );
            })}
            </div>

            {/* Desktop Consultation Form (Visible ONLY on Slide 3, clear of slide pagination) */}
            <AnimatePresence mode="wait">
              {currentSlideIndex === 2 && (
                <motion.div
                  key="hero-desktop-consultation-form"
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.05 : 0.45,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="hidden lg:block lg:col-span-5 pr-8 xl:pr-10 pointer-events-auto"
                >
                  <HeroConsultationForm idPrefix="hero-desktop" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* =======================================================================
            3. BOTTOM-LEFT: SCROLL EXPLORATION PROMPT
            ======================================================================= */}
        <div className="absolute bottom-4 sm:bottom-10 left-5 sm:left-8 lg:left-12 z-30 flex items-center gap-3 text-[#DFD9CF] pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              if (currentSlideIndex < HERO_SLIDES.length - 1) {
                navigateToSlide(currentSlideIndex + 1);
              } else {
                scrollToSection("projects");
              }
            }}
            aria-label="Scroll to explore next slide or projects"
            className="group flex items-center gap-3 text-left focus:outline-none cursor-pointer"
          >
            {/* Minimalist Capsule / Mouse Icon with Moving Dash */}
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
              {currentSlideIndex < 2
                ? "Scroll to explore"
                : "Explore Selected Projects"}
            </span>
          </button>
        </div>

        {/* =======================================================================
            4. RIGHT-EDGE: VERTICAL SLIDE PAGINATION (Clickable & Synchronised)
            ======================================================================= */}
        <aside
          aria-label="Hero Slide Selector"
          className="flex absolute right-2.5 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-30 flex-col items-center space-y-2.5 sm:space-y-3 select-none"
        >
          {HERO_SLIDES.map((slide, index) => {
            const isActive = currentSlideIndex === index;
            return (
              <React.Fragment key={`pag-${slide.id}`}>
                <button
                  type="button"
                  onClick={() => navigateToSlide(index)}
                  aria-label={`Switch to slide ${slide.number}: ${slide.titleLine1} ${slide.titleLine2}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "text-[11px] sm:text-[12px] font-mono tracking-widest transition-all duration-300 py-1 px-1.5 sm:px-2 focus:outline-none cursor-pointer",
                    isActive
                      ? "text-[#C5A880] font-bold scale-110"
                      : "text-white/40 hover:text-white/80 hover:scale-105"
                  )}
                >
                  {slide.number}
                </button>

                {/* Vertical Divider / Accent Bar */}
                {index < HERO_SLIDES.length - 1 && (
                  <div
                    className={cn(
                      "w-[1px] transition-all duration-500 ease-out",
                      isActive ? "h-6 sm:h-8 bg-[#C5A880]" : "h-3 sm:h-4 bg-white/20"
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </aside>
      </div>
      </div>

      {/* Mobile & Tablet Consultation Form (Visible ONLY on Slide 3 below hero) */}
      <AnimatePresence>
        {currentSlideIndex === 2 && (
          <motion.div
            key="hero-mobile-consultation-form"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{
              duration: shouldReduceMotion ? 0.05 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:hidden bg-[#121110] px-4 sm:px-8 py-8 border-t border-white/10"
          >
            <div className="max-w-lg mx-auto">
              <HeroConsultationForm idPrefix="hero-mobile" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Hero;
