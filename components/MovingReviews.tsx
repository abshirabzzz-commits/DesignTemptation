"use client";

import React, { useEffect, useState } from "react";
import { Star, ArrowUpRight } from "lucide-react";
import { Testimonial, TestimonialItem } from "@/components/ui/testimonial";
import {
  GOOGLE_BOOK_REVIEWS,
  GOOGLE_MAPS_LISTING_URL,
} from "@/data/google-reviews";
import { getDjangoBaseUrl } from "@/lib/api";
import { Reveal } from "./ScrollReveal";

function getInitials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function MovingReviews() {
  const [testimonialItems, setTestimonialItems] = useState<TestimonialItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFallbackGoogle, setIsFallbackGoogle] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadReviews() {
      try {
        const baseUrl = getDjangoBaseUrl();
        const res = await fetch(`${baseUrl}/api/reviews/`);
        if (res.ok) {
          const raw = await res.json();
          const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : null;
          if (list && isMounted) {
            const approved = list.filter((r: any) => r && r.is_approved !== false);
            const featured = approved.filter((r: any) => Boolean(r.is_featured));
            const displayList = featured.length > 0 ? featured : approved;
            const mapped: TestimonialItem[] = displayList.map((rev: any) => ({
              id: String(rev.id),
              name: rev.client_name,
              initials: getInitials(rev.client_name),
              role: rev.project_type || "Private Commission",
              location: rev.location || "Bengaluru",
              rating: Number(rev.rating) || 5,
              date: rev.year || "",
              review: rev.quote,
              badge: "Client Review",
              footerLabel: "Client Perspective",
            }));
            setTestimonialItems(mapped);
            setIsFallbackGoogle(false);
            setIsLoading(false);
            return;
          }
        }
        throw new Error("Unable to load reviews");
      } catch {
        if (!isMounted) return;
        const fallback: TestimonialItem[] = GOOGLE_BOOK_REVIEWS.map((rev) => ({
          id: rev.id,
          name: rev.authorName,
          initials: rev.initials,
          role: rev.role || "Verified Homeowner",
          location: rev.location || "Bengaluru",
          rating: rev.rating,
          date: rev.relativeTime,
          review: rev.text,
          badge: "Google Verified",
          footerLabel: "Google Customer Perspective",
        }));
        setTestimonialItems(fallback);
        setIsFallbackGoogle(true);
        setIsLoading(false);
      }
    }
    loadReviews();
    return () => {
      isMounted = false;
    };
  }, []);

  const reviewCount = testimonialItems.length;
  const avgRating =
    reviewCount > 0
      ? (
          testimonialItems.reduce((sum, item) => sum + (Number(item.rating) || 5), 0) /
          reviewCount
        ).toFixed(1)
      : "5.0";

  return (
    <section
      id="reviews"
      aria-label="Design Temptation Client Reviews"
      className="relative py-14 sm:py-20 lg:py-24 bg-[#EFE9E0] text-[#171615] overflow-hidden border-b border-[#DFD6C9]"
    >
      {/* Architectural Warm Ivory-to-Walnut Split Backdrop & Arches */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {/* Base warm ivory -> champagne -> deep walnut gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(108deg, #F5F0E8 0%, #EBE2D4 38%, #A38D75 64%, #3D2F24 85%, #231B14 100%)",
          }}
        />
        {/* Architectural Arch & Fluted Wall Accents on Right */}
        <div className="hidden md:block absolute right-0 top-0 bottom-0 w-[52%] overflow-hidden opacity-75">
          <div className="absolute -right-12 top-6 w-[440px] h-[520px] rounded-t-full border border-[#D4B58E]/25 bg-gradient-to-b from-[#2B2118]/45 to-transparent" />
          <div className="absolute right-28 top-14 w-[320px] h-[480px] rounded-t-full border border-[#D4B58E]/20 bg-gradient-to-b from-[#1E1610]/50 to-transparent" />
          {/* Warm Cove Ambient Light */}
          <div className="absolute right-24 bottom-8 w-[340px] h-[220px] rounded-full bg-[#E5B87A]/20 blur-3xl" />
        </div>
        {/* Subtle Foreground Softening */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#231B14]/20 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 sm:pb-12 border-b border-[#8C7452]/25">
          <div className="space-y-3">
            {/* Eyebrow Label with Bronze Accent Rule */}
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-[1px] bg-[#8C6F4C]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#6E5940]">
                {isFallbackGoogle ? "ATELIER GUESTBOOK · GOOGLE REVIEWS" : "ATELIER GUESTBOOK · CLIENT REVIEWS"}
              </span>
            </div>

            {/* Heading */}
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-[#171615] tracking-tight leading-[1.15]">
              Voices of Trust,<br />
              <span className="italic font-normal text-[#8C6F4C]">
                {isFallbackGoogle ? "Google Verified Reviews" : "Client Reflections"}
              </span>
            </h2>
          </div>

          {/* Aggregate Rating Pill (high contrast against walnut side on desktop, subtle pill on mobile) */}
          {reviewCount > 0 && (
            <div className="flex sm:flex-col sm:items-end items-center justify-between sm:justify-start gap-1.5 px-3.5 py-2 sm:p-0 rounded-full sm:rounded-none bg-[#231B14]/75 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none">
              <div className="flex items-center gap-1 text-[#D4B58E]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-[#D4B58E] text-[#D4B58E]"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#FAF8F5]/90 sm:text-[#FAF8F5]/90">
                {avgRating} RATING
              </p>
            </div>
          )}
        </Reveal>

        {/* =====================================================================
            COMPACT CENTERED GLASSMORPHISM CAROUSEL
            ===================================================================== */}
        <Reveal delay={0.08} y={12} className="pt-10 sm:pt-14 pb-4">
          {isLoading ? (
            <div className="py-12 text-center text-xs uppercase tracking-widest text-[#5A5248]">
              Loading client reflections...
            </div>
          ) : reviewCount > 0 ? (
            <Testimonial
              testimonials={testimonialItems}
              autoplay={true}
              autoplayInterval={5000}
              showControls={reviewCount > 1}
              showDots={false}
              showCounter={false}
              showAffordance={false}
            />
          ) : (
            <div className="py-12 text-center text-sm text-[#5A5248]">
              Featured client testimonials will appear here once published by our studio.
            </div>
          )}
        </Reveal>

        {/* =====================================================================
            GOOGLE REVIEW CALL TO ACTION
            ===================================================================== */}
        <div className="pt-8 sm:pt-10 flex flex-col items-center justify-center space-y-3">
          <a
            href={GOOGLE_MAPS_LISTING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-7 py-3 rounded-full border border-[#8C6F4C]/60 bg-[#FAF8F5]/85 backdrop-blur-md text-[#171615] hover:bg-[#171615] hover:text-[#FAF8F5] hover:border-[#171615] transition-all duration-300 font-sans text-[11.5px] uppercase tracking-[0.2em] font-semibold shadow-lg group cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#8C6F4C]"
          >
            <Star className="w-3.5 h-3.5 fill-[#C59B5F] text-[#C59B5F] transition-colors" aria-hidden="true" />
            <span>WRITE A GOOGLE REVIEW</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>

          {isFallbackGoogle && (
            <p className="text-[11px] font-sans text-[#3D2F24]/80 tracking-wider text-center pt-1 max-w-md bg-[#FAF8F5]/60 px-3 py-1 rounded-full">
              * Review text lightly adapted for brand naming. Verified genuine Google Maps customer reviews.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default MovingReviews;
