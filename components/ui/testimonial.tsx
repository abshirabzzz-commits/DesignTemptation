"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Star,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Quote,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion, PanInfo } from "motion/react";
import { cn } from "@/lib/utils";

export interface TestimonialItem {
  id?: string;
  name: string;
  role?: string;
  location?: string;
  avatar?: string;
  initials?: string;
  rating?: number;
  date?: string;
  review: string;
  badge?: string;
  footerLabel?: string;
}

export interface TestimonialProps {
  testimonials: TestimonialItem[];
  className?: string;
  cardClassName?: string;
  autoplay?: boolean;
  autoplayInterval?: number;
  showControls?: boolean;
  showDots?: boolean;
  showCounter?: boolean;
  showAffordance?: boolean;
  onChange?: (index: number) => void;
}

interface CardContentProps {
  item: TestimonialItem;
  className?: string;
}

function ReviewCardContent({ item, className }: CardContentProps) {
  const initials =
    item.initials ||
    item.name
      .split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase();

  return (
    <article
      className={cn(
        "relative w-full max-w-[300px] sm:max-w-none mx-auto rounded-xl sm:rounded-2xl p-3.5 sm:p-6 select-none overflow-hidden",
        "bg-[#FAF8F5]/72 backdrop-blur-xl",
        "border border-[#D4B58E]/65 shadow-[0_18px_44px_-12px_rgba(34,24,16,0.28)] sm:shadow-[0_22px_54px_-14px_rgba(34,24,16,0.28)]",
        "ring-1 ring-inset ring-white/55",
        className
      )}
    >
      {/* Subtle Top & Bottom Champagne Glass Sheen */}
      <div
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-12 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C5A880]/45 to-transparent"
        aria-hidden="true"
      />

      {/* Top Header Row */}
      <div className="relative flex items-start justify-between gap-2 sm:gap-3 pb-2 sm:pb-3 border-b border-[#8C7452]/15">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Circular Initials Avatar */}
          <div
            className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-[#5C4938] border border-[#D4B58E]/60 flex items-center justify-center text-[#FAF8F5] font-serif font-semibold text-[10px] sm:text-sm shrink-0 shadow-sm"
            aria-hidden="true"
          >
            {initials}
          </div>

          {/* Client Name & Location Details */}
          <div className="min-w-0">
            <h4 className="font-serif text-sm sm:text-[17px] font-medium text-[#171615] tracking-wide leading-tight truncate">
              {item.name}
            </h4>
            <p className="font-sans text-[10px] sm:text-[11.5px] text-[#5A5248] pt-0.5 truncate">
              {item.role || "Verified Homeowner"}
              {item.location ? ` · ${item.location}` : ""}
              {item.date ? ` · ${item.date}` : ""}
            </p>
          </div>
        </div>

        {/* Gold Stars & Review Label */}
        <div className="flex flex-col items-end gap-0.5 sm:gap-1 shrink-0">
          <div
            className="flex items-center gap-0.5"
            aria-label={`${item.rating || 5} out of 5 stars`}
          >
            {Array.from({ length: item.rating || 5 }).map((_, i) => (
              <Star
                key={i}
                className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 fill-[#C59B5F] text-[#C59B5F]"
                aria-hidden="true"
              />
            ))}
          </div>
          <div className="inline-flex items-center gap-1 text-[8.5px] sm:text-[9.5px] font-mono uppercase tracking-wider text-[#6E5940]">
            <CheckCircle2 className="w-2.5 h-2.5 text-[#8C6F4C]" aria-hidden="true" />
            <span>{item.badge || "Client Review"}</span>
          </div>
        </div>
      </div>

      {/* Card Body / Compact Serif Quotation */}
      <div className="relative pt-2.5 sm:pt-3.5 pb-0.5 sm:pb-1">
        <Quote
          className="w-4 h-4 sm:w-5 sm:h-5 text-[#8C6F4C]/40 mb-0.5 sm:mb-1 shrink-0 select-none"
          aria-hidden="true"
        />
        <blockquote className="font-serif text-[13px] sm:text-[16px] leading-[1.48] sm:leading-[1.6] text-[#1F1C18] font-normal italic break-words">
          &ldquo;{item.review}&rdquo;
        </blockquote>
      </div>
    </article>
  );
}

export function Testimonial({
  testimonials,
  className,
  cardClassName,
  autoplay = true,
  autoplayInterval = 5000,
  showControls = true,
  onChange,
}: TestimonialProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const total = testimonials?.length || 0;
  const currentIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;

  useEffect(() => {
    onChange?.(currentIndex);
  }, [currentIndex, onChange]);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPageVisible(document.visibilityState === "visible");
    };
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    setDirection("next");
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setDirection("prev");
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev]);

  // Automatic rotation every 5s (paused on hover, focus, drag, hidden tab, or reduced motion)
  const isPaused =
    !autoplay ||
    isHovered ||
    isFocused ||
    isDragging ||
    !isPageVisible ||
    Boolean(shouldReduceMotion) ||
    total <= 1;

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      handleNext();
    }, autoplayInterval);
    return () => window.clearInterval(timer);
  }, [isPaused, autoplayInterval, handleNext]);

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    const offset = info.offset.x;
    const velocity = info.velocity.x;

    if (offset < -45 || velocity < -250) {
      handleNext();
    } else if (offset > 45 || velocity > 250) {
      handlePrev();
    }
  };

  if (!testimonials || total === 0) {
    return null;
  }

  const currentItem = testimonials[currentIndex];

  return (
    <div
      ref={containerRef}
      aria-roledescription="carousel"
      aria-label="Client testimonials carousel"
      data-paused={String(isPaused)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      className={cn("relative w-full max-w-3xl mx-auto flex flex-col items-center", className)}
    >
      {/* Compact Centered Single-Card Stage with Subtle Flanking Arrows on Desktop */}
      <div className="w-full flex items-center justify-center gap-4 sm:gap-8">
        {showControls && total > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous review"
            className="hidden sm:inline-flex w-9 h-9 shrink-0 rounded-full border border-[#8C6F4C]/40 hover:border-[#171615] bg-[#4A3B2E]/85 hover:bg-[#171615] text-[#FAF8F5] transition-all duration-200 items-center justify-center shadow-md cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#8C6F4C]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        )}

        <div className="flex-1 min-w-0 max-w-[540px] overflow-hidden">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={`slide-${currentIndex}`}
              custom={direction}
              variants={{
                enter: (dir: "next" | "prev") => ({
                  x: shouldReduceMotion ? 0 : dir === "next" ? 44 : -44,
                  opacity: 0,
                }),
                center: {
                  x: 0,
                  opacity: 1,
                  transition: shouldReduceMotion
                    ? { duration: 0.01 }
                    : { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
                },
                exit: (dir: "next" | "prev") => ({
                  x: shouldReduceMotion ? 0 : dir === "next" ? -44 : 44,
                  opacity: 0,
                  transition: shouldReduceMotion
                    ? { duration: 0.01 }
                    : { duration: 0.22, ease: "easeOut" },
                }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              drag={total > 1 && !shouldReduceMotion ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragStart={() => setIsDragging(true)}
              onDragEnd={handleDragEnd}
              whileDrag={{ cursor: "grabbing" }}
              className={cn(
                "w-full touch-pan-y",
                total > 1 && !shouldReduceMotion && "cursor-grab active:cursor-grabbing"
              )}
            >
              <ReviewCardContent item={currentItem} className={cardClassName} />
            </motion.div>
          </AnimatePresence>
        </div>

        {showControls && total > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next review"
            className="hidden sm:inline-flex w-9 h-9 shrink-0 rounded-full border border-[#8C6F4C]/40 hover:border-[#171615] bg-[#4A3B2E]/85 hover:bg-[#171615] text-[#FAF8F5] transition-all duration-200 items-center justify-center shadow-md cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#8C6F4C]"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Mobile Prev / Next Arrows (no dots, no counter) */}
      {showControls && total > 1 && (
        <div className="sm:hidden mt-3.5 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous review"
            className="w-9 h-9 rounded-full border border-[#8C6F4C]/40 bg-[#4A3B2E]/90 hover:bg-[#171615] text-[#FAF8F5] transition-all duration-200 flex items-center justify-center shadow-md cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#8C6F4C]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next review"
            className="w-9 h-9 rounded-full border border-[#8C6F4C]/40 bg-[#4A3B2E]/90 hover:bg-[#171615] text-[#FAF8F5] transition-all duration-200 flex items-center justify-center shadow-md cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#8C6F4C]"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default Testimonial;
