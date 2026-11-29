"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, X, Check, Compass, Layers } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { getDjangoBaseUrl } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Reveal } from "./ScrollReveal";

export interface MaterialSwatch {
  name: string;
  finish: string;
  color: string;
  texturePattern: string;
}

export interface ServiceDoorItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  caption: string;
  pinnedImage: string;
  pinnedAlt: string;
  pinnedLabel: string;
  sketchTitle: string;
  sketchScale: string;
  designerNote: string;
  materialSwatches: MaterialSwatch[];
  disciplines: string[];
  href: string;
  enquiryHref: string;
  doorWoodName: string;
}

const VERIFIED_DOORS: ServiceDoorItem[] = [
  {
    id: "door-01",
    number: "01",
    slug: "residential",
    title: "Interior Design",
    subtitle: "Private Residences & Penthouses",
    description:
      "Bespoke spatial curation, custom architectural millwork, and tactile materiality conceived around the way you live.",
    image: "/images/services/service-residential.jpg",
    imageAlt: "Luxury minimalist living salon with dark oak joinery and honed travertine floors",
    caption: "Plate 01 · Spatial Light Study & Oak Joinery",
    pinnedImage: "/images/projects/project-01-horizontal.jpg",
    pinnedAlt: "Architectural living salon diurnal daylight study",
    pinnedLabel: "Plate 01 · Diurnal Daylight Study",
    sketchTitle: "Living Salon 48' × 24' · South Aperture",
    sketchScale: "Scale 1:50 · Revision C",
    designerNote:
      "Honed travertine flooring with 10mm recessed shadow gap meeting vertical fluted oak joinery.",
    materialSwatches: [
      {
        name: "Smoked Fluted Oak",
        finish: "Vertical 12mm reeding",
        color: "#2C2520",
        texturePattern:
          "repeating-linear-gradient(90deg,#241e1a_0px,#241e1a_2px,#352c26_2px,#352c26_6px)",
      },
      {
        name: "Honed Roman Travertine",
        finish: "Cross-cut open pore fill",
        color: "#D4C5B0",
        texturePattern:
          "repeating-linear-gradient(0deg,#cfbfab_0px,#cfbfab_1px,#d9ccb9_1px,#d9ccb9_24px)",
      },
    ],
    disciplines: [
      "Residential & Commercial",
      "Space Planning",
      "Custom Furnishings & Millwork",
    ],
    href: "/services#residential",
    enquiryHref: "/contact?service=residential",
    doorWoodName: "Smoked American Walnut",
  },
  {
    id: "door-02",
    number: "02",
    slug: "architecture",
    title: "Architecture",
    subtitle: "Structural Volumes & Daylighting",
    description:
      "Harmonious dialogue between exterior topography, sculptural concrete geometry, and curated natural diurnal light.",
    image: "/images/services/service-architecture.jpg",
    imageAlt: "Modern luxury villa architecture with stone colonnades and reflecting pool",
    caption: "Plate 02 · Massing, Solar Orientation & Colonnade",
    pinnedImage: "/images/projects/project-03-architectural.jpg",
    pinnedAlt: "Architectural pavilion modernist concrete geometry",
    pinnedLabel: "Plate 02 · Massing & Colonnade",
    sketchTitle: "Colonnade Section A-A · Solar Path 28°",
    sketchScale: "Scale 1:100 · Site Plan",
    designerNote:
      "3.8m cantilevered brise-soleil shields western glare while reflecting pool casts ambient daylight.",
    materialSwatches: [
      {
        name: "Honed Roman Travertine",
        finish: "Monolithic facade cladding",
        color: "#CEC0A8",
        texturePattern:
          "repeating-linear-gradient(90deg,#c4b59d_0px,#c4b59d_2px,#d6c8b2_2px,#d6c8b2_30px)",
      },
      {
        name: "Board-Formed Concrete",
        finish: "Natural cementitious timber grain",
        color: "#8C877E",
        texturePattern:
          "repeating-linear-gradient(0deg,#7f7a71_0px,#7f7a71_2px,#948f86_2px,#948f86_16px)",
      },
    ],
    disciplines: [
      "Site Topography & Master Planning",
      "Facade & Volumetric Conception",
      "Seamless Indoor-Outdoor Flow",
    ],
    href: "/services#architecture",
    enquiryHref: "/contact?service=architecture",
    doorWoodName: "Quarter-Sawn Dark Walnut",
  },
  {
    id: "door-03",
    number: "03",
    slug: "turnkey",
    title: "Turnkey Execution",
    subtitle: "Artisanal Direction & Delivery",
    description:
      "Meticulous site management, master craftsman coordination, bespoke furniture fabrication, and white-glove handover.",
    image: "/images/services/service-turnkey.jpg",
    imageAlt: "Master craftsman inspecting bespoke wood fluting and stone shadow gap detail",
    caption: "Plate 03 · Joinery Fabrication & White-Glove Handover",
    pinnedImage: "/images/studio/studio-atelier.jpg",
    pinnedAlt: "Atelier workshop joinery curation and fabrication",
    pinnedLabel: "Plate 03 · Joinery Fabrication",
    sketchTitle: "Bespoke Joinery Joint · 6mm Shadow Line",
    sketchScale: "Scale 1:10 · Millwork Detail",
    designerNote:
      "Hand-patinated architectural bronze hardware coordinated with heavy Belgian bouclé upholstery.",
    materialSwatches: [
      {
        name: "Blackened Steel & Bronze",
        finish: "Hand-patinated alloy",
        color: "#21201F",
        texturePattern:
          "repeating-linear-gradient(45deg,#191817_0px,#191817_1px,#282625_1px,#282625_8px)",
      },
      {
        name: "Natural Bouclé & Linen",
        finish: "Heavy-gauge artisanal weave",
        color: "#DFD8CB",
        texturePattern:
          "repeating-linear-gradient(0deg,#d3cbbe_0px,#d3cbbe_1px,#e6dfd4_1px,#e6dfd4_5px)",
      },
    ],
    disciplines: [
      "Full Space Transformation",
      "Bespoke Millwork & Fabrication",
      "White-Glove Site Handover",
    ],
    href: "/services#turnkey",
    enquiryHref: "/contact?service=turnkey",
    doorWoodName: "Patinated Walnut & Bronze",
  },
];

export function ServicesPreview() {
  const [doors, setDoors] = useState<ServiceDoorItem[]>(VERIFIED_DOORS);
  const [activeDoorIndex, setActiveDoorIndex] = useState<number | null>(null);
  const [hoveredDoorIndex, setHoveredDoorIndex] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const switchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync dynamic active services from Django API (falls back to VERIFIED_DOORS only on network/API failure)
  useEffect(() => {
    let isMounted = true;
    async function loadServices() {
      try {
        const baseUrl = getDjangoBaseUrl();
        const res = await fetch(`${baseUrl}/api/services/?active=true`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && isMounted) {
            const mapped: ServiceDoorItem[] = data.map((apiItem: any, idx: number) => {
              const template =
                VERIFIED_DOORS.find((d) => d.slug === apiItem.slug) ||
                VERIFIED_DOORS[idx % VERIFIED_DOORS.length];
              const slug = apiItem.slug || template.slug;
              return {
                ...template,
                id: String(apiItem.id ?? slug),
                slug,
                number: String(idx + 1).padStart(2, "0"),
                title: apiItem.title || template.title,
                subtitle: apiItem.subtitle || template.subtitle,
                description: apiItem.description || template.description,
                image: apiItem.image || template.image,
                disciplines:
                  Array.isArray(apiItem.disciplines) && apiItem.disciplines.length > 0
                    ? apiItem.disciplines
                    : template.disciplines,
                href: `/services#${slug}`,
                enquiryHref: `/contact?service=${slug}`,
              };
            });
            setDoors(mapped);
          }
        }
      } catch {
        // preserve verified defaults on API failure
      }
    }
    loadServices();
    return () => {
      isMounted = false;
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  // Keyboard accessibility: Escape closes open door
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeDoorIndex !== null) {
        setActiveDoorIndex(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeDoorIndex]);

  // Smooth two-phase door switching:
  // If another door is open, close it first before opening the selected door
  const handleDoorClick = (index: number) => {
    if (isAnimating) return;

    // Toggle off if clicking the currently open door
    if (activeDoorIndex === index) {
      setActiveDoorIndex(null);
      return;
    }

    // If another door is already open, close it first, then reveal the new door
    if (activeDoorIndex !== null) {
      setIsAnimating(true);
      setActiveDoorIndex(null); // swing current door closed

      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
      switchTimerRef.current = setTimeout(() => {
        setActiveDoorIndex(index); // swing selected door open
        setIsAnimating(false);
      }, prefersReduced ? 50 : 380);
      return;
    }

    // Direct open when no door is currently open
    setActiveDoorIndex(index);
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-label="Design Temptation Architectural Services"
      className="relative py-14 sm:py-16 lg:py-20 xl:py-24 bg-gradient-to-b from-[#261F1A] via-[#1D1713] to-[#14100C] text-[#FAF8F5] overflow-x-clip border-b border-[#382E26]"
    >
      {/* Directional Studio Ambient Lighting */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 right-1/4 w-[750px] h-[650px] bg-gradient-to-b from-[#E6D5B8]/15 via-[#8C7452]/8 to-transparent rounded-full blur-3xl opacity-90" />
        <div className="absolute bottom-0 inset-x-0 h-44 bg-gradient-to-t from-[#2E241D]/60 via-[#1C1612]/30 to-transparent pointer-events-none" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        {/* =====================================================================
            DESKTOP & TABLET TWO-COLUMN COMPOSITION
            Left: Editorial Headline & Explore Link
            Right: Three Architectural Doors Stage (520-560px)
            ===================================================================== */}
        <div className="hidden md:flex flex-col lg:flex-row items-stretch gap-8 lg:gap-10 xl:gap-12">
          {/* -------------------------------------------------------------------
              LEFT COLUMN: Left-Aligned Editorial Typography
              ------------------------------------------------------------------- */}
          <Reveal className="w-full lg:w-[290px] xl:w-[320px] shrink-0 flex flex-col justify-center items-start text-left py-4 lg:py-6">
            <div className="space-y-3 lg:space-y-3.5 flex flex-col items-start text-left w-full">
              {/* Left-Aligned OUR SERVICES label & decorative horizontal line */}
              <div className="flex items-center gap-2.5">
                <span className="font-sans text-[11px] font-semibold tracking-[0.28em] uppercase text-[#C5A880]">
                  OUR SERVICES
                </span>
                <span className="w-8 h-[1px] bg-[#C5A880]/70 inline-block" />
              </div>

              {/* Editorial Serif Heading */}
              <h2 className="font-serif text-3xl sm:text-4xl md:text-[38px] lg:text-[44px] xl:text-[50px] font-medium text-[#FAF8F5] leading-[1.08] tracking-tight">
                Crafting Spaces, <br />
                <span className="italic font-normal text-[#E8D4B8]">Enriching Lives</span>
              </h2>

              {/* Description */}
              <p className="font-sans text-[14px] lg:text-[15px] xl:text-[15.5px] text-[#B5A99B] font-light leading-relaxed max-w-[290px] lg:max-w-[310px]">
                From concept to completion, our services are designed to bring your vision to life.
              </p>
            </div>

            {/* Explore Services CTA */}
            <div className="pt-5 lg:pt-6 flex justify-start w-full">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.2em] font-semibold text-[#FAF8F5] hover:text-[#C5A880] transition-colors group cursor-pointer"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5 text-[#C5A880]" />
              </Link>
            </div>
          </Reveal>

          {/* -------------------------------------------------------------------
              RIGHT COLUMN: Three Architectural Doors Stage
              Expanded Flex 4.2 provides generous width for moodboard content
              ------------------------------------------------------------------- */}
          <div
            role="region"
            aria-label="Three Architectural Doors Showcase"
            className="w-full lg:flex-1 shrink-0 lg:shrink h-[520px] lg:h-[550px] xl:h-[570px] flex items-stretch gap-3.5 lg:gap-4.5 select-none"
            style={{ perspective: "2000px" }}
          >
            {doors.map((door, index) => {
              const isExpanded = activeDoorIndex === index;
              const isAnyExpanded = activeDoorIndex !== null;
              const isContracted = isAnyExpanded && !isExpanded;
              const isHoveredAjar = !isAnyExpanded && hoveredDoorIndex === index;

              // Generous 4.2 flex ratio ensures the open moodboard has abundant width (>640px)
              const flexClass = isExpanded
                ? "flex-[4.2]"
                : isContracted
                ? "flex-[0.65]"
                : "flex-1";
              const revealClass = isExpanded
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none";
              // Open door leaf width: scaled to swing cleanly into its dedicated hinge bay
              const doorLeafWidth = isExpanded ? "w-[145px] lg:w-[155px]" : "w-full";
              const shadowClass = isExpanded
                ? "opacity-90 shadow-[20px_0_35px_rgba(0,0,0,0.85)]"
                : "opacity-0";
              const doorPadding = isContracted ? "p-3 lg:p-3.5" : "p-5 lg:p-6";
              const numberSize = isContracted ? "text-lg lg:text-xl" : "text-3xl lg:text-4xl";
              const titleSize = isContracted ? "text-[12px] lg:text-[13px]" : "text-xl lg:text-2xl";
              const underlineWidth = isContracted ? "w-6" : "w-10";

              return (
                <div
                  key={door.id}
                  className={cn(
                    "relative h-full transition-[flex] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] min-w-0",
                    flexClass
                  )}
                  data-expanded={isExpanded ? "true" : "false"}
                  data-contracted={isContracted ? "true" : "false"}
                >
                  {/* Outer Architectural Walnut Door Frame Casing */}
                  <div className="relative w-full h-full rounded-sm border-2 border-[#685240] bg-[#120D0A] shadow-[0_18px_44px_rgba(0,0,0,0.72),inset_0_0_0_1px_rgba(197,168,128,0.16)] flex overflow-hidden">
                    {/* Subtle warm interior light peeking behind ajar door on hover */}
                    <div
                      className={cn(
                        "absolute inset-0 z-0 bg-gradient-to-r from-[#E8D4B8]/25 via-[#C5A880]/10 to-transparent transition-opacity duration-500 pointer-events-none",
                        isHoveredAjar ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {/* =========================================================
                        BEHIND-THE-DOOR REVEALED DESIGNER'S INSPIRATION WALL
                        Positioned clear of the left door hinge bay (left-[52px]/[58px])
                        Balanced 38/62 split with zero overlap and zero clipping!
                        ========================================================= */}
                    <div
                      data-revealed={isExpanded ? "true" : "false"}
                      className={cn(
                        "absolute inset-0 z-10 bg-[#F5F0E8] text-[#1E1C19] flex transition-all duration-500 overflow-hidden",
                        isExpanded
                          ? "left-[50px] lg:left-[56px] xl:left-[60px] opacity-100 pointer-events-auto border-l border-[#3D3025] shadow-[-8px_0_20px_rgba(0,0,0,0.45)]"
                          : "left-0 opacity-0 pointer-events-none",
                        revealClass
                      )}
                    >
                      {/* Top Blackened Steel Sliding Rail & Hanging Brackets */}
                      <div className="absolute top-0 inset-x-0 h-9 z-20 flex items-center justify-between px-4 sm:px-5 pointer-events-none border-b border-[#D8CEBF] bg-[#EDE5D8]">
                        {/* Architectural Sliding Track Rail */}
                        <div className="absolute top-2 inset-x-3 h-[2px] bg-[#2E2822] rounded-full shadow-inner opacity-75" />

                        {/* Atelier Specification Tag Badge — Solid background shields text from track line */}
                        <div className="relative z-10 flex items-center gap-2 bg-[#FAF7F2] px-2.5 py-1 rounded-2xs border border-[#D8CEBF] shadow-2xs">
                          <div className="w-3 h-3.5 bg-[#231F1C] rounded-[1px] shadow-sm flex items-center justify-center shrink-0">
                            <div className="w-1 h-1 rounded-full bg-[#C5A880]" />
                          </div>
                          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#5C554B] font-semibold whitespace-nowrap">
                            ATELIER SPECIFICATION · {door.doorWoodName}
                          </span>
                        </div>

                        {/* Close Door Button */}
                        <div className="relative z-10 flex items-center gap-3 pointer-events-auto">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveDoorIndex(null);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#8C877E]/50 hover:border-[#171615] bg-white/95 hover:bg-white text-[9px] font-sans tracking-[0.14em] uppercase text-[#171615] transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
                            aria-label="Close door"
                          >
                            <X className="w-3 h-3 text-[#171615]" />
                            <span>Close Door</span>
                          </button>
                        </div>
                      </div>

                      {/* -------------------------------------------------------
                          LEFT 40%: HERO PHOTOGRAPH + PINNED PHOTO PLATE
                          Completely visible within its frame, zero clipping!
                          ------------------------------------------------------- */}
                      <div className="relative w-[40%] xl:w-[41%] h-full pt-10 pb-3.5 px-3.5 flex flex-col justify-between shrink-0 bg-[#ECE4D8] border-r border-[#D9D0C1]">
                        {/* Main Project Hero Photo */}
                        <div className="relative w-full h-[60%] rounded-xs overflow-hidden border-2 border-white shadow-md group">
                          <Image
                            src={door.image}
                            alt={door.imageAlt}
                            fill
                            priority={index === 0}
                            sizes="25vw"
                            className="object-cover object-center group-hover:scale-102 transition-transform duration-700"
                          />
                          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />
                          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-start pointer-events-none">
                            <span className="inline-block px-2 py-0.5 rounded-2xs bg-black/70 backdrop-blur-xs border border-white/20 text-[7.5px] lg:text-[8px] font-sans uppercase tracking-[0.08em] text-[#FAF8F5] font-medium drop-shadow-sm whitespace-nowrap">
                              {door.subtitle}
                            </span>
                          </div>
                        </div>

                        {/* Pinned Secondary Study & Architectural Plate */}
                        <div className="relative w-full h-[36%] rounded-xs bg-white p-2.5 border border-[#D5CDC0] shadow-sm flex items-center gap-2.5">
                          {/* Miniature Pinned Photo */}
                          <div className="relative w-[30%] h-full rounded-2xs overflow-hidden shrink-0 border border-black/10">
                            <Image
                              src={door.pinnedImage}
                              alt={door.pinnedAlt}
                              fill
                              sizes="10vw"
                              className="object-cover object-center"
                            />
                            {/* Brass Corner Tack */}
                            <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-gradient-to-br from-[#F5E6D3] to-[#B89255] border border-black/20 shadow-xs" />
                          </div>

                          {/* Architectural Sketch / Floor Plan Blueprint Callout */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between h-full py-0.5">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1 text-[7.5px] font-mono text-[#8C7452] uppercase font-semibold">
                                <Compass className="w-2.5 h-2.5 shrink-0" />
                                <span className="truncate">{door.sketchScale}</span>
                              </div>
                              <p className="font-serif text-[9.5px] xl:text-[10px] leading-snug text-[#171615] font-medium line-clamp-2">
                                {door.sketchTitle}
                              </p>
                            </div>

                            <p className="font-sans text-[8px] xl:text-[8.5px] text-[#6E665B] leading-tight line-clamp-2 italic">
                              "{door.designerNote}"
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* -------------------------------------------------------
                          RIGHT 60%: HIGH-READABILITY EDITORIAL MOODBOARD
                          Generous width, unclipped material swatches without ellipsis!
                          ------------------------------------------------------- */}
                      <div className="relative w-[60%] xl:w-[59%] h-full pt-10 pb-4 px-5 sm:px-6 lg:px-7 bg-[#F5F0E8] z-10 flex flex-col justify-between overflow-y-auto overflow-x-hidden">
                        <div className="space-y-2.5 lg:space-y-3">
                          {/* Number & Breadcrumb */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-serif text-lg font-light text-[#8C7452] tracking-wider">
                                {door.number}
                              </span>
                              <span className="w-8 h-[1.5px] bg-[#8C7452]/70 inline-block" />
                              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#8C7452] font-semibold">
                                SPECIFICATION SHEET
                              </span>
                            </div>
                          </div>

                          {/* Large Serif Title */}
                          <h3 className="font-serif text-2xl lg:text-[28px] xl:text-[32px] font-light text-[#171615] leading-[1.08] tracking-tight">
                            {door.title}
                          </h3>

                          {/* Refined Architectural Description */}
                          <p className="font-sans text-[12px] lg:text-[12.5px] text-[#4F483F] font-light leading-relaxed">
                            {door.description}
                          </p>

                          {/* TACTILE MATERIAL SWATCHES (Real Wood, Stone, Metal Samples) */}
                          <div className="p-2.5 rounded-xs bg-[#ECE5DA] border border-[#DDD4C5] space-y-1.5 shadow-2xs">
                            <div className="flex items-center justify-between border-b border-[#DDD4C5] pb-1">
                              <span className="text-[8.5px] font-sans uppercase tracking-[0.16em] text-[#7A7164] font-semibold flex items-center gap-1">
                                <Layers className="w-2.5 h-2.5 text-[#8C7452]" />
                                MATERIAL PALETTE
                              </span>
                              <span className="text-[8px] font-mono text-[#8C7452] uppercase truncate">
                                {door.doorWoodName}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {door.materialSwatches.map((swatch, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="flex items-start gap-2 p-2 rounded-xs bg-[#FAF8F5] border border-[#DDD4C5] min-w-0"
                                >
                                  <div
                                    className="w-5 h-5 rounded-[2px] border border-black/15 shadow-inner shrink-0 mt-0.5"
                                    style={{
                                      backgroundColor: swatch.color,
                                      backgroundImage: swatch.texturePattern,
                                    }}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[9.5px] font-serif text-[#1E1C19] font-medium leading-snug">
                                      {swatch.name}
                                    </p>
                                    <p className="text-[8px] lg:text-[8.5px] text-[#7A7164] leading-snug mt-0.5">
                                      {swatch.finish}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Scope / Deliverables Checklist */}
                          <div className="space-y-1 pt-0.5 text-[11.5px] lg:text-[12px] text-[#24211D]">
                            {door.disciplines.map((item, dIdx) => (
                              <div key={dIdx} className="flex items-center gap-2">
                                <span className="w-3.5 h-3.5 rounded-full bg-[#1A1816] text-[#FAF8F5] flex items-center justify-center shrink-0">
                                  <Check className="w-2 h-2 stroke-[2.5]" />
                                </span>
                                <span className="font-light tracking-wide">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* CTA Actions: Solid Black Learn More + Enquire */}
                        <div className="pt-2.5 border-t border-[#DED5C7] flex flex-wrap items-center gap-2.5">
                          <Link
                            href={door.href}
                            className="inline-flex items-center justify-center gap-2 h-9 px-4.5 bg-[#1A1816] hover:bg-[#2C2723] active:scale-[0.985] text-[#FAF8F5] font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase transition-all shadow-sm rounded-full shrink-0"
                          >
                            <span>Learn More</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
                          </Link>

                          <Link
                            href={door.enquiryHref}
                            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 border border-[#B0A799] hover:border-[#171615] bg-white/80 hover:bg-white text-[#171615] font-sans text-[10.5px] font-medium tracking-[0.12em] uppercase transition-all rounded-full shrink-0"
                          >
                            <span>Enquire</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#7C756B]" />
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* =========================================================
                        GENUINE 3D ROTATING ARCHITECTURAL DOOR LEAF (Desktop)
                        Rotates around the left hinge edge when clicked!
                        Swings cleanly into dedicated hinge bay clear of moodboard
                        ========================================================= */}
                    <motion.div
                      role="button"
                      tabIndex={0}
                      aria-expanded={isExpanded}
                      aria-label={`Architectural Door ${door.number}: ${door.title}. Click to ${
                        isExpanded ? "close door" : "swing door open and view inspiration wall"
                      }`}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse" && !isAnyExpanded) {
                          setHoveredDoorIndex(index);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse" && hoveredDoorIndex === index) {
                          setHoveredDoorIndex(null);
                        }
                      }}
                      onClick={() => {
                        setHoveredDoorIndex(null);
                        handleDoorClick(index);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleDoorClick(index);
                        }
                      }}
                      animate={{
                        rotateY: prefersReduced
                          ? 0
                          : isExpanded
                          ? -76
                          : isHoveredAjar
                          ? -16
                          : 0,
                      }}
                      transition={{
                        duration: prefersReduced ? 0 : isExpanded ? 0.72 : 0.45,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{
                        transformOrigin: "left center",
                        transformStyle: "preserve-3d",
                      }}
                      className={cn(
                        "absolute top-0 bottom-0 left-0 z-20 cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#C5A880] pointer-events-auto",
                        doorLeafWidth
                      )}
                    >
                      {/* Dynamic Cast Shadow of the Swung Door */}
                      <div
                        className={cn(
                          "absolute inset-0 bg-black/85 transition-opacity duration-500 pointer-events-none",
                          isExpanded
                            ? "opacity-90 shadow-[22px_0_38px_rgba(0,0,0,0.88)]"
                            : isHoveredAjar
                            ? "opacity-45 shadow-[12px_0_24px_rgba(0,0,0,0.65)]"
                            : "opacity-0"
                        )}
                      />

                      {/* PHYSICAL 3D WALNUT DOOR SLAB (Fluted Walnut Finish + Glazed Architectural Inset) */}
                      <div
                        className={cn(
                          "relative w-full h-full rounded-sm overflow-hidden bg-gradient-to-b from-[#33261E] via-[#221914] to-[#140E0B] border-2 border-[#685240] shadow-[0_14px_38px_rgba(0,0,0,0.75)] flex flex-col justify-between group",
                          doorPadding
                        )}
                      >
                        {/* Architectural Vertical Fluted Walnut & Natural Wood Grain Overlay */}
                        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.028)_0px,rgba(0,0,0,0.2)_2px,rgba(197,168,128,0.035)_4px,rgba(0,0,0,0.24)_6px)] pointer-events-none z-10" />

                        {/* Luminous High-Contrast Architectural Project Photograph */}
                        <div className="absolute inset-0 overflow-hidden pointer-events-none">
                          <Image
                            src={door.image}
                            alt={door.imageAlt}
                            fill
                            sizes="33vw"
                            className="object-cover object-center scale-100 group-hover:scale-[1.03] transition-transform duration-700"
                          />
                          {/* Warm Walnut & Glass Reflection Sheen */}
                          <div className="absolute inset-0 bg-gradient-to-tr from-[#140E0B]/88 via-black/30 to-[#C5A880]/10" />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#120D0A]/95 via-black/40 via-40% to-black/20" />
                          {/* Rich bottom gradient scrim to guarantee text readability */}
                          <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#120D0A]/95 via-black/75 via-45% to-transparent pointer-events-none" />
                        </div>

                        {/* Recessed Architectural Door Inset Frame Borders + Subtle Brass Inlay */}
                        <div className="absolute inset-2.5 rounded-xs border border-[#C5A880]/22 pointer-events-none z-10" />
                        <div className="absolute inset-3.5 rounded-xs border border-black/55 pointer-events-none z-10" />

                        {/* Slender Vertical Brushed-Brass Pull Handle (Right Side of Door) */}
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-20">
                          <div className="w-2.5 h-1 rounded-full bg-gradient-to-r from-[#8C704B] via-[#E8D2B0] to-[#8C704B] shadow-sm" />
                          <div className="w-[1.5px] h-2.5 bg-[#DFC39B] shadow-sm" />
                          <div className="w-[4px] h-24 lg:h-28 rounded-full bg-gradient-to-r from-[#8C704B] via-[#F2E4D0] to-[#9E7E54] shadow-[2px_4px_14px_rgba(0,0,0,0.9)]" />
                          <div className="w-[1.5px] h-2.5 bg-[#DFC39B] shadow-sm" />
                          <div className="w-2.5 h-1 rounded-full bg-gradient-to-r from-[#8C704B] via-[#E8D2B0] to-[#8C704B] shadow-sm" />
                        </div>

                        {/* Left Vertical Brass Pivot Hinge Plates */}
                        <div className="absolute left-0 top-10 w-1.5 h-8 bg-gradient-to-b from-[#E8D4B8] via-[#C5A880] to-[#8C7452] rounded-r-xs shadow-sm z-20" />
                        <div className="absolute left-0 bottom-10 w-1.5 h-8 bg-gradient-to-b from-[#E8D4B8] via-[#C5A880] to-[#8C7452] rounded-r-xs shadow-sm z-20" />

                        {/* Door Surface Top: Minimal Species Badge when contracted */}
                        <div className="relative z-20">
                          {isContracted && (
                            <span className="text-[7.5px] font-mono tracking-widest text-[#C5A880] uppercase opacity-80 block truncate">
                              PORTAL {door.number}
                            </span>
                          )}
                        </div>

                        {/* Door Surface Bottom: Number, Service Title & Minimal Divider (fades when open to avoid clutter) */}
                        <div
                          className={cn(
                            "relative z-20 flex flex-col justify-end max-w-full transition-opacity duration-300",
                            isExpanded ? "opacity-0 pointer-events-none" : "opacity-100"
                          )}
                        >
                          {/* Number is strictly aligned horizontally across all 3 doors */}
                          <p
                            className={cn(
                              "font-serif font-light text-[#E8D4B8] leading-none drop-shadow-md",
                              numberSize
                            )}
                          >
                            {door.number}
                          </p>

                          {/* Reserved consistent-height container so 1-line and 2-line titles never shift */}
                          <div
                            className={cn(
                              "flex items-start mt-2",
                              isContracted ? "min-h-[36px] lg:min-h-[40px]" : "min-h-[60px] lg:min-h-[68px]"
                            )}
                          >
                            <h3
                              className={cn(
                                "font-serif font-light text-[#FAF8F5] leading-snug tracking-wide drop-shadow-md",
                                titleSize
                              )}
                            >
                              {door.title}
                            </h3>
                          </div>

                          {/* Minimal underline rule */}
                          <div className={cn("h-[1.5px] bg-[#C5A880] shadow-sm mt-2", underlineWidth)} />

                          {isContracted && (
                            <div className="pt-1.5 flex items-center gap-1 text-[8px] font-sans uppercase tracking-[0.16em] text-[#C5A880]">
                              <span>Switch ↗</span>
                            </div>
                          )}
                        </div>

                        {/* Visible 3D Thickness Edge of the Door Slab (Right Edge) */}
                        <div
                          className="absolute top-0 right-0 w-[16px] h-full bg-gradient-to-r from-[#2D2119] via-[#463427] to-[#1A130E] border-y border-[#685240] pointer-events-none z-10"
                          style={{
                            transformOrigin: "right center",
                            transform: "rotateY(90deg) translateZ(8px)",
                          }}
                        />
                      </div>
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* =====================================================================
            MOBILE VIEW: Real Architectural Doors with Door-Opening Animation
            Three visually identifiable architectural doors with wood texture,
            brass hardware, frames, and single-column inspiration wall reveal
            ===================================================================== */}
        <div className="md:hidden space-y-6 select-none">
          {/* Section Header on Mobile */}
          <Reveal className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="font-sans text-[11px] font-semibold tracking-[0.28em] uppercase text-[#C5A880]">
                OUR SERVICES
              </span>
              <span className="w-7 h-[1px] bg-[#C5A880]/60 inline-block" />
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#FAF8F5] leading-tight">
              Crafting Spaces, <br />
              <span className="italic font-normal text-[#E8D4B8]">Enriching Lives</span>
            </h2>

            <p className="font-sans text-[14.5px] text-[#B5A99B] font-light leading-relaxed">
              From concept to completion, our services are designed to bring your vision to life.
            </p>
          </Reveal>

          {/* Three Real Architectural Doors Stack */}
          <div
            role="region"
            aria-label="Mobile Architectural Services"
            className="space-y-4"
          >
            {doors.map((door, index) => {
              const isExpanded = activeDoorIndex === index;

              return (
                <div
                  key={`mobile-${door.id}`}
                  className="rounded-xs overflow-hidden border-2 border-[#544336] bg-[#16120F] shadow-lg transition-all duration-300"
                >
                  {/* Physical Architectural Door Header / Closed Slab */}
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    aria-label={`Architectural Door ${door.number}: ${door.title}. Tap to ${
                      isExpanded ? "close door" : "open door and view atelier moodboard"
                    }`}
                    onClick={() => handleDoorClick(index)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleDoorClick(index);
                      }
                    }}
                    className={cn(
                      "relative w-full text-left cursor-pointer transition-all duration-500 overflow-hidden",
                      isExpanded ? "h-24 sm:h-28" : "h-28 sm:h-32"
                    )}
                  >
                    {/* Background Project Photography Inset */}
                    <div className="absolute inset-0 pointer-events-none">
                      <Image
                        src={door.image}
                        alt={door.imageAlt}
                        fill
                        sizes="100vw"
                        className="object-cover object-center"
                      />
                      {/* Dark Scrim and Rich Walnut Tone Grading */}
                      <div className="absolute inset-0 bg-gradient-to-r from-[#140E0B]/92 via-black/58 to-[#140E0B]/88" />
                      {/* Fluted Walnut Grain Overlay */}
                      <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.024)_0px,rgba(0,0,0,0.18)_2px,rgba(197,168,128,0.03)_4px,rgba(0,0,0,0.22)_6px)]" />
                      {/* Inner Beveled Door Frame Inset with Subtle Brass Reveal */}
                      <div className="absolute inset-1.5 border border-[#C5A880]/20 rounded-2xs" />
                    </div>

                    {/* Left Brass Pivot Hinge */}
                    <div className="absolute left-0 top-3 w-1.5 h-6 bg-gradient-to-b from-[#E8D4B8] via-[#C5A880] to-[#8C7452] rounded-r-xs shadow-sm z-20" />
                    <div className="absolute left-0 bottom-3 w-1.5 h-6 bg-gradient-to-b from-[#E8D4B8] via-[#C5A880] to-[#8C7452] rounded-r-xs shadow-sm z-20" />

                    {/* Right Brushed-Brass Pull Handle */}
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-20">
                      <div className="w-2 h-1 rounded-full bg-gradient-to-r from-[#8C704B] via-[#E8D2B0] to-[#8C704B] shadow-sm" />
                      <div className="w-[1.5px] h-1.5 bg-[#DFC39B] shadow-sm" />
                      <div className="w-[3.5px] h-12 rounded-full bg-gradient-to-r from-[#8C704B] via-[#F2E4D0] to-[#9E7E54] shadow-md" />
                      <div className="w-[1.5px] h-1.5 bg-[#DFC39B] shadow-sm" />
                      <div className="w-2 h-1 rounded-full bg-gradient-to-r from-[#8C704B] via-[#E8D2B0] to-[#8C704B] shadow-sm" />
                    </div>

                    {/* Door Surface Content (Vertically Balanced, Clean Minimal Presentation) */}
                    <div className="relative z-10 h-full pl-5 pr-12 py-4 flex flex-col justify-center">
                      {isExpanded && (
                        <span className="absolute top-3 right-10 text-[9px] font-sans tracking-wider text-[#FAF8F5]/80 uppercase bg-white/10 px-2 py-0.5 rounded-full border border-white/15">
                          Door Swung Open
                        </span>
                      )}

                      {/* Service Number, Title, Underline & Tap Cue */}
                      <div className="space-y-1.5 max-w-full">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-serif text-2xl sm:text-3xl font-light text-[#E8D4B8] leading-none">
                            {door.number}
                          </span>
                          <h3 className="font-serif text-[19px] sm:text-xl font-light text-[#FAF8F5] tracking-wide leading-tight">
                            {door.title}
                          </h3>
                        </div>
                        <div className="w-8 h-[1.5px] bg-[#C5A880]" />
                        {!isExpanded && (
                          <p className="text-[9.5px] font-sans tracking-[0.16em] uppercase text-[#C5A880] pt-0.5">
                            Tap to swing open ↗
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Revealed Mobile Inspiration Wall (Full Single-Column Atelier View) */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: prefersReduced ? 0 : 0.4,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="overflow-hidden bg-[#FAF7F2] text-[#1E1C19] border-t-2 border-[#544336]"
                      >
                        {/* Top Hanging Track Header */}
                        <div className="relative w-full h-7 bg-[#EFE9DF] border-b border-[#D8D0C2] flex items-center justify-between px-4 shrink-0 shadow-2xs">
                          <div className="absolute top-2.5 inset-x-3 h-[2px] bg-[#2E2822] rounded-full shadow-inner" />
                          <div className="relative z-10 flex items-center gap-1.5">
                            <div className="w-2.5 h-3.5 bg-[#231F1C] rounded-[1px] shadow-sm flex items-center justify-center">
                              <div className="w-1 h-1 rounded-full bg-[#C5A880]" />
                            </div>
                            <span className="text-[8.5px] font-mono tracking-widest text-[#7C756B] uppercase font-semibold truncate">
                              ATELIER {door.number} · MOODBOARD
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveDoorIndex(null);
                            }}
                            className="relative z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[#8C877E]/50 hover:border-[#171615] bg-white/90 text-[8.5px] font-sans tracking-wider uppercase text-[#171615]"
                            aria-label="Close door"
                          >
                            <X className="w-2.5 h-2.5" />
                            <span>Close</span>
                          </button>
                        </div>

                        {/* Stacked Inspiration Content */}
                        <div className="p-4 sm:p-5 space-y-3.5">
                          {/* Project Photograph */}
                          <div className="space-y-1">
                            <div className="relative w-full aspect-[16/10] rounded-xs overflow-hidden shadow-xs border-[2px] border-white">
                              <Image
                                src={door.image}
                                alt={door.imageAlt}
                                fill
                                sizes="100vw"
                                className="object-cover object-center"
                              />
                            </div>
                            <p className="text-[9.5px] font-serif italic text-[#7A7368] text-center">
                              {door.caption}
                            </p>
                          </div>

                          {/* Material & Finish Swatches */}
                          <div className="p-2.5 bg-white border border-[#DDD5C7] rounded-xs space-y-1.5 shadow-2xs">
                            <div className="flex items-center justify-between border-b border-[#E8E1D5] pb-1">
                              <span className="text-[8.5px] font-sans uppercase tracking-[0.16em] text-[#8C877E] font-semibold flex items-center gap-1">
                                <Layers className="w-2.5 h-2.5 text-[#8C7452]" />
                                MATERIAL PALETTE
                              </span>
                              <span className="text-[8px] font-mono text-[#C5A880] uppercase truncate">
                                {door.doorWoodName}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {door.materialSwatches.slice(0, 2).map((swatch, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="flex items-start gap-1.5 p-1.5 rounded-xs bg-[#FAF8F5] border border-[#EFE9DF] min-w-0"
                                >
                                  <div
                                    className="w-4.5 h-4.5 rounded-[2px] border border-black/15 shadow-inner shrink-0 mt-0.5"
                                    style={{
                                      backgroundColor: swatch.color,
                                      backgroundImage: swatch.texturePattern,
                                    }}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[9px] font-serif text-[#1E1C19] font-medium leading-snug">
                                      {swatch.name}
                                    </p>
                                    <p className="text-[7.5px] text-[#8C877E] leading-snug mt-0.5">
                                      {swatch.finish}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Architectural Sketch Note */}
                          <div className="p-2.5 bg-[#FAF6F0] border border-[#E0D7C9] rounded-xs space-y-1">
                            <div className="flex items-center gap-1 text-[8.5px] font-mono text-[#8C7452] uppercase font-semibold">
                              <Compass className="w-2.5 h-2.5" />
                              <span>{door.sketchTitle} ({door.sketchScale})</span>
                            </div>
                            <p className="text-[9px] font-sans text-[#5C554B] italic">
                              "{door.designerNote}"
                            </p>
                          </div>

                          {/* Service Concept & Scope */}
                          <div className="space-y-1.5 pt-0.5">
                            <div className="space-y-0.5">
                              <h4 className="font-serif text-2xl font-light text-[#171615]">
                                {door.title}
                              </h4>
                              <p className="font-serif italic text-[12px] text-[#8C8071]">
                                {door.subtitle}
                              </p>
                            </div>
                            <p className="font-sans text-[12.5px] text-[#4A443D] font-light leading-relaxed">
                              {door.description}
                            </p>
                          </div>

                          {/* Deliverables Checklist */}
                          <div className="space-y-1 pt-1 border-t border-[#DDD5C7]">
                            <p className="text-[8.5px] font-sans uppercase tracking-[0.18em] text-[#8C877E] font-semibold pt-0.5">
                              SCOPE & DELIVERABLES
                            </p>
                            <div className="space-y-1 text-[11.5px] text-[#24211D]">
                              {door.disciplines.map((d, dIdx) => (
                                <div key={dIdx} className="flex items-center gap-2">
                                  <span className="w-3.5 h-3.5 rounded-full bg-[#C5A880]/20 text-[#8C7452] flex items-center justify-center shrink-0">
                                    <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                                  </span>
                                  <span className="font-light">{d}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Dual Action CTAs */}
                          <div className="pt-2 border-t border-[#DDD5C7] flex flex-wrap gap-2">
                            <Link
                              href={door.href}
                              className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 h-10 rounded-full bg-[#1A1816] text-[#FAF8F5] font-sans text-[11px] font-semibold tracking-wider uppercase shadow-xs"
                            >
                              <span>Learn More</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
                            </Link>
                            <Link
                              href={door.enquiryHref}
                              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full border border-[#B0A799] bg-white text-[#171615] font-sans text-[11px] font-medium tracking-wider uppercase"
                            >
                              <span>Enquire</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#8C877E]" />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Explore Link at bottom for mobile */}
          <div className="pt-2">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.2em] font-semibold text-[#FAF8F5] hover:text-[#C5A880] transition-colors group cursor-pointer"
            >
              <span>Explore All Services</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5 text-[#C5A880]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ServicesPreview;
