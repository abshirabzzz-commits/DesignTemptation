"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Star,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Quote,
  MessageCircle,
  House,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  GOOGLE_BOOK_REVIEWS,
  GOOGLE_MAPS_LISTING_URL,
  GoogleBookReview,
} from "@/data/google-reviews";
import { getDjangoBaseUrl } from "@/lib/api";
import { buildWhatsAppUrl } from "@/lib/site-settings";
import { useSiteSettings } from "@/components/SiteSettingsProvider";

/* ─── types ─────────────────────────────────────────────────── */
interface ReviewItem {
  id: string;
  name: string;
  initials: string;
  role: string;
  location: string;
  rating: number;
  date: string;
  review: string;
}

/* ─── helpers ───────────────────────────────────────────────── */
function getInitials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function StarRow({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          aria-hidden="true"
          style={{ width: size, height: size }}
          className={s <= rating ? "text-[#D4B58E] fill-[#D4B58E]" : "text-white/20"}
        />
      ))}
    </div>
  );
}

/* ─── compact glassmorphism review card ─────────────────────── */
function GlassReviewCard({ item }: { item: ReviewItem }) {
  return (
    <article className="relative w-full max-w-lg mx-auto flex flex-col rounded-2xl bg-[#FAF8F5]/[0.08] backdrop-blur-md border border-[#C5A880]/25 shadow-[0_14px_36px_rgba(0,0,0,0.42)] p-5 sm:p-6">
      {/* Subtle quote watermark */}
      <Quote
        aria-hidden="true"
        className="w-6 h-6 text-[#D4B58E]/20 absolute top-4 right-4 pointer-events-none"
        strokeWidth={1.25}
      />

      {/* Star Rating */}
      <div className="mb-2.5">
        <StarRow rating={item.rating} size={13} />
      </div>

      {/* Serif Quotation */}
      <blockquote className="font-serif text-[15.5px] sm:text-[17px] text-[#FAF8F5] font-light leading-relaxed mb-4 break-words">
        &ldquo;{item.review}&rdquo;
      </blockquote>

      {/* Client Details */}
      <div className="flex items-center gap-3 pt-3.5 border-t border-[#C5A880]/15">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold tracking-wider bg-[#C5A880]/20 border border-[#C5A880]/40 text-[#D4B58E] select-none"
          aria-hidden="true"
        >
          {item.initials}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-[#FAF8F5] leading-tight truncate">{item.name}</p>
          <p className="text-[11.5px] text-[#B8ACA0] font-light leading-tight mt-0.5 truncate">
            {item.role}
            {item.location ? ` · ${item.location}` : ""}
            {item.date ? ` · ${item.date}` : ""}
          </p>
        </div>

        {/* Google Verified Mark */}
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 shrink-0 opacity-90"
          aria-label="Google verified review"
        >
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
      </div>
    </article>
  );
}

/* ─── page ─────────────────────────────────────────────────── */
export default function ReviewsPage() {
  const settings = useSiteSettings();
  const shouldReduceMotion = useReducedMotion();
  const whatsappHref = buildWhatsAppUrl(
    settings.phone,
    "Hello Design Temptation! I'd like to discuss a project with you."
  );

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  /* ── load reviews from API, fallback to google-reviews.ts ── */
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const baseUrl = getDjangoBaseUrl();
        const res = await fetch(`${baseUrl}/api/reviews/`);
        if (res.ok) {
          const raw = await res.json();
          const list: any[] = Array.isArray(raw)
            ? raw
            : Array.isArray(raw?.data)
            ? raw.data
            : [];
          const approved = list.filter((r) => r && r.is_approved !== false);
          if (approved.length > 0 && mounted) {
            setReviews(
              approved.map((r: any) => ({
                id: String(r.id),
                name: r.client_name || "Client",
                initials: getInitials(r.client_name || ""),
                role: r.project_type || "Private Commission",
                location: r.location || "Bengaluru",
                rating: Number(r.rating) || 5,
                date: r.year || "",
                review: r.quote || "",
              }))
            );
            setIsLoading(false);
            return;
          }
        }
        throw new Error("fallback");
      } catch {
        if (!mounted) return;
        setReviews(
          GOOGLE_BOOK_REVIEWS.map((r: GoogleBookReview) => ({
            id: r.id,
            name: r.authorName,
            initials: r.initials,
            role: r.role || "Verified Homeowner",
            location: r.location || "Bengaluru",
            rating: r.rating,
            date: r.relativeTime,
            review: r.text,
          }))
        );
        setIsLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  /* ── track document visibility for auto-rotation ── */
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPageVisible(document.visibilityState === "visible");
    };
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const totalReviews = reviews.length;
  const avgRating =
    totalReviews > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : 5;
  const fiveStarPercent =
    totalReviews > 0
      ? Math.round((reviews.filter((r) => r.rating === 5).length / totalReviews) * 100)
      : 100;

  const prev = useCallback(() => {
    if (totalReviews <= 1) return;
    setActiveIdx((i) => (i - 1 + totalReviews) % totalReviews);
  }, [totalReviews]);

  const next = useCallback(() => {
    if (totalReviews <= 1) return;
    setActiveIdx((i) => (i + 1) % totalReviews);
  }, [totalReviews]);

  /* ── automatic 5s rotation (pauses on hover, focus, hidden tab, reduced motion) ── */
  const isPaused = isHovered || isFocused || !isPageVisible || Boolean(shouldReduceMotion);

  useEffect(() => {
    if (isLoading || totalReviews <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % totalReviews);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isLoading, totalReviews, isPaused]);

  /* ── touch swipe handlers ── */
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartX.current;
    const dy = touch.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else prev();
    }
  };

  /* ── keyboard navigation ── */
  const handleCarouselKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#12100E] text-[#FAF8F5]">
      <Header />

      <main className="flex-1 pt-[68px] sm:pt-[72px] overflow-x-clip">
        {/* ── Hero & Stats Header ───────────────────────────────── */}
        <section className="relative pt-10 sm:pt-14 pb-10 sm:pb-12 border-b border-white/10">
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[640px] h-[300px] bg-radial from-[#C5A880]/14 to-transparent" />
          </div>

          <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 space-y-6">
            {/* Far-left Home Icon */}
            <div className="flex items-center justify-start">
              <Link
                href="/"
                aria-label="Go to homepage"
                title="Go to homepage"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#C5A880]/35 bg-white/[0.04] text-[#D4B58E] hover:text-[#FAF8F5] hover:border-[#D4B58E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#12100E]"
              >
                <House className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </Link>
            </div>

            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <div className="flex items-center justify-center gap-3.5">
                <span className="w-10 sm:w-14 h-px bg-[#C5A880]/45" aria-hidden="true" />
                <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#D4B58E] font-medium">
                  Client Perspectives
                </p>
                <span className="w-10 sm:w-14 h-px bg-[#C5A880]/45" aria-hidden="true" />
              </div>

              <h1 className="font-serif text-[36px] sm:text-5xl lg:text-[54px] font-light text-[#FAF8F5] tracking-tight leading-[1.08]">
                Words From Our <span className="italic text-[#D4B58E]">Clients</span>
              </h1>

              <p className="text-[14.5px] sm:text-[15.5px] text-[#B8ACA0] font-light leading-relaxed">
                Genuine perspectives from homeowners and businesses across Bengaluru who entrusted
                our studio with their spaces.
              </p>

              {/* Compact Review Stats Pill */}
              {!isLoading && totalReviews > 0 && (
                <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-white/[0.06] backdrop-blur-sm border border-[#C5A880]/25 rounded-full px-5 py-2 mt-1">
                  <StarRow rating={Math.round(avgRating)} size={13} />
                  <span className="text-xs sm:text-[13px] text-[#FAF8F5] font-medium">
                    {avgRating.toFixed(1)} · {totalReviews} Reviews · {fiveStarPercent}% 5-Star
                  </span>
                  <a
                    href={GOOGLE_MAPS_LISTING_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11.5px] text-[#D4B58E] hover:text-[#FAF8F5] transition-colors inline-flex items-center gap-1"
                    aria-label="View on Google Maps (opens in new tab)"
                  >
                    <span>Google</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── Auto-Advancing Glassmorphism Carousel ─────────────── */}
        <section
          className="relative py-12 sm:py-16 px-4 sm:px-8"
          aria-roledescription="carousel"
          aria-label="Client testimonials carousel"
          data-paused={String(isPaused)}
          data-reduced-motion={String(Boolean(shouldReduceMotion))}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsFocused(false);
            }
          }}
          onKeyDown={handleCarouselKeyDown}
        >
          {/* Ambient bronze glow behind glass card */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[280px] rounded-full bg-[#C5A880]/12 blur-3xl" />
          </div>

          <div className="relative z-10 max-w-3xl mx-auto">
            {isLoading ? (
              <div
                className="w-full max-w-xl mx-auto h-56 rounded-2xl bg-white/[0.06] border border-[#C5A880]/20 animate-pulse"
                aria-hidden="true"
              />
            ) : totalReviews === 0 ? (
              <p className="text-center text-[#B8ACA0] py-12">No reviews yet.</p>
            ) : (
              <div className="space-y-7">
                {/* Desktop: Arrows flanking the compact centered card */}
                <div className="flex items-center justify-center gap-3 sm:gap-5">
                  <button
                    type="button"
                    onClick={prev}
                    className="hidden sm:inline-flex w-10 h-10 shrink-0 rounded-full border border-[#C5A880]/30 bg-white/[0.05] text-[#FAF8F5] hover:border-[#D4B58E] hover:bg-[#C5A880]/15 items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E] cursor-pointer"
                    aria-label="Previous review"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  {/* Sliding Viewport */}
                  <div
                    className="flex-1 min-w-0 max-w-lg overflow-hidden"
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                  >
                    <div
                      className={`flex items-start ${
                        shouldReduceMotion
                          ? ""
                          : "transition-transform duration-500 ease-out"
                      }`}
                      style={{ transform: `translateX(-${activeIdx * 100}%)` }}
                      aria-live="polite"
                    >
                      {reviews.map((item) => (
                        <div key={item.id} className="w-full shrink-0 px-0.5">
                          <GlassReviewCard item={item} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={next}
                    className="hidden sm:inline-flex w-10 h-10 shrink-0 rounded-full border border-[#C5A880]/30 bg-white/[0.05] text-[#FAF8F5] hover:border-[#D4B58E] hover:bg-[#C5A880]/15 items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E] cursor-pointer"
                    aria-label="Next review"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Mobile Prev / Next Arrows (no dots, no counter) */}
                <div className="sm:hidden flex items-center justify-center gap-5">
                  <button
                    type="button"
                    onClick={prev}
                    className="inline-flex w-10 h-10 shrink-0 rounded-full border border-[#D4B58E]/35 bg-white/[0.05] text-[#FAF8F5] items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E] cursor-pointer"
                    aria-label="Previous review"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={next}
                    className="inline-flex w-10 h-10 shrink-0 rounded-full border border-[#D4B58E]/35 bg-white/[0.05] text-[#FAF8F5] items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B58E] cursor-pointer"
                    aria-label="Next review"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── Dark Editorial CTA ────────────────────────────────── */}
        <section className="bg-[#171615] border-t border-white/10 py-16 sm:py-20 px-4 sm:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="flex items-center justify-center gap-3.5">
              <span className="w-10 h-px bg-[#C5A880]/40" aria-hidden="true" />
              <p className="text-[11px] tracking-[0.3em] uppercase text-[#D4B58E] font-medium">
                Begin Your Story
              </p>
              <span className="w-10 h-px bg-[#C5A880]/40" aria-hidden="true" />
            </div>

            <h2 className="font-serif text-[30px] sm:text-4xl lg:text-[42px] font-light leading-[1.15] text-[#FAF8F5] tracking-tight">
              Ready to Create a Space{" "}
              <span className="italic text-[#D4B58E]">You&rsquo;ll Love?</span>
            </h2>

            <p className="text-[14.5px] sm:text-[15.5px] text-[#B8ACA0] font-light leading-relaxed max-w-xl mx-auto">
              Let&rsquo;s design a thoughtful, enduring environment tailored to your lifestyle.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2.5 h-12 px-8 rounded-full bg-[#C5A880] text-[#171615] font-sans text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4B58E] transition-colors"
              >
                <span>Start Your Project</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 h-12 px-8 rounded-full border border-white/20 text-[#FAF8F5] font-sans text-xs uppercase tracking-[0.16em] font-medium hover:border-[#C5A880] hover:text-[#D4B58E] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
