"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Home, Gem, Heart } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { TRANSFORMATION_SHOWCASE } from "@/data/content";
import { TransformationItem } from "@/types";
import { Reveal, RevealImage } from "./ScrollReveal";

interface BeforeAfterProps {
  data?: TransformationItem;
  items?: TransformationItem[];
  beforeImage?: string;
  afterImage?: string;
  beforeAlt?: string;
  afterAlt?: string;
  projectName?: string;
  location?: string;
  description?: string;
}

const IMPACT_HIGHLIGHTS = [
  {
    icon: Home,
    title: "Modern Aesthetics",
    subtitle: "Timeless designs",
  },
  {
    icon: Gem,
    title: "Premium Quality",
    subtitle: "Lasting value",
  },
  {
    icon: Heart,
    title: "Better Living",
    subtitle: "A space you'll love",
  },
] as const;

export function BeforeAfter({
  data = TRANSFORMATION_SHOWCASE,
  items,
  beforeImage,
  afterImage,
  beforeAlt,
  afterAlt,
  projectName,
  location,
}: BeforeAfterProps) {
  const transformationList: TransformationItem[] =
    items && items.length > 0
      ? items
      : [
          {
            ...data,
            beforeImage: beforeImage ?? data.beforeImage,
            afterImage: afterImage ?? data.afterImage,
            beforeAlt:
              beforeAlt ??
              data.beforeAlt ??
              "Interior space before renovation with raw unfinished structure",
            afterAlt:
              afterAlt ??
              data.afterAlt ??
              "Completed interior space with refined materials, custom joinery, and warm lighting",
            projectName: projectName ?? data.projectName,
            location: location ?? data.location,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [afterError, setAfterError] = useState(false);
  const [beforeError, setBeforeError] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const currentItem = transformationList[activeIndex] ?? transformationList[0];
  const currentBeforeImage = currentItem.beforeImage;
  const currentAfterImage = currentItem.afterImage;
  const currentBeforeAlt =
    currentItem.beforeAlt ?? "Interior space before renovation with raw unfinished structure";
  const currentAfterAlt =
    currentItem.afterAlt ??
    "Completed interior space with refined materials, custom joinery, and warm lighting";

  useEffect(() => {
    setAfterError(false);
  }, [currentAfterImage]);

  useEffect(() => {
    setBeforeError(false);
  }, [currentBeforeImage]);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignored if pointer capture was already released
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSliderPosition((prev) => Math.max(0, prev - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSliderPosition((prev) => Math.min(100, prev + 5));
    }
  };

  return (
    <section
      id="transformation"
      aria-label="Before and After Transformation"
      className="relative py-12 sm:py-20 lg:py-24 bg-[#12100E] text-[#FAF8F5] overflow-hidden border-b border-white/[0.06]"
    >
      {/* Subtle Ambient Warmth & Decorative Hairline */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-radial from-[#C5A880]/[0.08] via-[#8C7452]/[0.03] to-transparent blur-3xl" />
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full border border-[#C5A880]/10 hidden lg:block" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 space-y-10 sm:space-y-12">
        {/* 1. Centered Section Heading */}
        <Reveal className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-3.5">
            <span className="w-10 sm:w-14 h-[1px] bg-[#C5A880]/40" aria-hidden="true" />
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#D4B58E] font-medium">
              TRANSFORMATION
            </p>
            <span className="w-10 sm:w-14 h-[1px] bg-[#C5A880]/40" aria-hidden="true" />
          </div>

          <h2 className="font-serif text-[30px] sm:text-5xl lg:text-[54px] font-light text-[#FAF8F5] tracking-tight leading-[1.08]">
            Before &amp; <span className="text-[#D4B58E]">After</span>
          </h2>

          <p className="text-[14.5px] sm:text-[15.5px] text-[#B8ACA0] font-light leading-relaxed">
            See the remarkable difference our designs bring to life.
          </p>
        </Reveal>

        {/* 2. Two-Column Editorial Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
          {/* LEFT — Rounded Before & After Comparison Panel */}
          <RevealImage className="lg:col-span-7 xl:col-span-8 space-y-3">
            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={handleKeyDown}
              tabIndex={0}
              role="slider"
              aria-label="Before and after transformation comparison slider"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(sliderPosition)}
              className="group relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-[#1B1714] select-none cursor-ew-resize focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E]/70 touch-none shadow-[0_24px_60px_rgba(0,0,0,0.55)] border border-white/12"
            >
              {/* AFTER Image (Full background layer) */}
              <div className="absolute inset-0 overflow-hidden">
                {!afterError ? (
                  <Image
                    src={currentAfterImage}
                    alt={currentAfterAlt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className={`object-cover ${
                      shouldReduceMotion
                        ? ""
                        : "transition-transform duration-700 ease-out lg:group-hover:scale-[1.02]"
                    }`}
                    onError={() => setAfterError(true)}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#1B1714] text-xs text-[#8C877E]">
                    After Renovation View
                  </div>
                )}
                {/* AFTER Pill Label */}
                <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 px-3.5 py-1 rounded-full bg-[#D4B58E] text-[#171615] text-[11px] font-sans font-semibold tracking-wide pointer-events-none z-10 shadow-md">
                  After
                </div>
              </div>

              {/* BEFORE Image (Clipped overlay layer) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{
                  clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
                }}
              >
                {!beforeError ? (
                  <Image
                    src={currentBeforeImage}
                    alt={currentBeforeAlt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className={`object-cover ${
                      shouldReduceMotion
                        ? ""
                        : "transition-transform duration-700 ease-out lg:group-hover:scale-[1.02]"
                    }`}
                    onError={() => setBeforeError(true)}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#1B1714] text-xs text-[#8C877E]">
                    Before Renovation View
                  </div>
                )}
                {/* BEFORE Pill Label */}
                <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 px-3.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-[#FAF8F5] text-[11px] font-sans font-medium tracking-wide pointer-events-none z-10">
                  Before
                </div>
              </div>

              {/* Center Draggable Divider & White Circular Handle with Left/Right Arrows */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-white/90 pointer-events-none z-20 shadow-[0_0_12px_rgba(0,0,0,0.45)]"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 sm:w-10 sm:h-10 bg-white text-[#171615] rounded-full flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.45)] border border-black/10 transition-transform duration-200 group-hover:scale-105">
                  <ChevronLeft className="w-3.5 h-3.5 -mr-0.5 stroke-[2.2]" aria-hidden="true" />
                  <ChevronRight className="w-3.5 h-3.5 -ml-0.5 stroke-[2.2]" aria-hidden="true" />
                </div>
              </div>
            </div>

            {/* Subtle Project Caption */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11.5px] text-[#8C8071]">
              <span className="uppercase tracking-[0.16em]">
                {currentItem.location}
              </span>
              <span className="font-light text-[#8C8071]/80">
                Drag handle or use arrow keys
              </span>
            </div>
          </RevealImage>

          {/* RIGHT — Transformation Highlights */}
          <Reveal
            delay={0.08}
            className="lg:col-span-5 xl:col-span-4 lg:border-l lg:border-[#C5A880]/20 lg:pl-8 xl:pl-10 space-y-6"
          >
            <div className="space-y-2.5">
              <p className="text-[11px] font-sans tracking-[0.26em] uppercase text-[#D4B58E] font-semibold">
                OUR IMPACT
              </p>

              <h3 className="font-serif text-[28px] sm:text-[32px] lg:text-[34px] font-light text-[#FAF8F5] leading-[1.15]">
                From Ordinary{" "}
                <span className="block">
                  to <span className="text-[#D4B58E]">Extraordinary</span>
                </span>
              </h3>

              <p className="text-[14px] text-[#B8ACA0] font-light leading-relaxed max-w-sm">
                A perfect blend of creativity, functionality and elegance.
              </p>
            </div>

            {/* Three Benefit Rows */}
            <ul className="space-y-4">
              {IMPACT_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.title}
                    className="group flex items-start gap-3.5 transition-transform duration-200 hover:translate-x-0.5"
                  >
                    <div className="w-9 h-9 rounded-lg border border-[#C5A880]/25 bg-[#1C1814] flex items-center justify-center shrink-0 text-[#D4B58E] group-hover:border-[#D4B58E]/60 transition-colors">
                      <Icon className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-sans text-[14px] font-medium text-[#FAF8F5] leading-snug">
                        {item.title}
                      </p>
                      <p className="font-sans text-[12.5px] text-[#9E9388] font-light">
                        {item.subtitle}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Outlined Pill CTA */}
            <div className="pt-1">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2.5 h-11 px-6 rounded-full border border-[#D4B58E]/70 hover:bg-[#D4B58E] text-[#FAF8F5] hover:text-[#171615] font-sans text-xs font-medium tracking-[0.08em] transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.25)]"
              >
                <span>Start Your Transformation</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D4B58E] group-hover:text-[#171615] transition-all duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>

        {/* 3. Bottom Project Navigation Indicators (when multiple pairs exist) */}
        {transformationList.length > 1 && (
          <div className="flex items-center justify-center gap-4 pt-2">
            <span className="w-16 sm:w-24 h-[1px] bg-white/10" aria-hidden="true" />
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Transformation projects">
              {transformationList.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id ?? `${item.projectName}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`View transformation ${idx + 1}: ${item.projectName}`}
                    onClick={() => {
                      setActiveIndex(idx);
                      setSliderPosition(50);
                    }}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-[#D4B58E] ring-2 ring-[#D4B58E]/40 ring-offset-2 ring-offset-[#12100E] scale-110"
                        : "bg-white/20 hover:bg-white/45"
                    }`}
                  />
                );
              })}
            </div>
            <span className="w-16 sm:w-24 h-[1px] bg-white/10" aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  );
}
