"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { RevealStagger, RevealItem } from "./ScrollReveal";

export interface ProcessStage {
  step: string;
  number: string;
  title: string;
  description: string;
  details: string[];
}

export const PROCESS_STAGES: ProcessStage[] = [
  {
    step: "01",
    number: "01",
    title: "CONSULTATION",
    description: "Understand the client's requirements, lifestyle and project vision.",
    details: [
      "Initial discussion",
      "Requirements gathering",
      "Lifestyle understanding",
      "Project planning",
    ],
  },
  {
    step: "02",
    number: "02",
    title: "CONCEPT & DESIGN",
    description: "Develop the design direction, layouts, materials and visual concepts.",
    details: [
      "Space planning",
      "Mood boards & materials",
      "Layout drawings",
      "Budget alignment",
    ],
  },
  {
    step: "03",
    number: "03",
    title: "3D VISUALIZATION",
    description: "Present realistic 3D views and refine the design with the client.",
    details: [
      "3D modelling",
      "Material and lighting visualization",
      "Design refinement",
      "Client approval",
    ],
  },
  {
    step: "04",
    number: "04",
    title: "EXECUTION",
    description: "Coordinate execution and bring the approved design into reality.",
    details: [
      "Site coordination",
      "Material implementation",
      "Quality supervision",
      "Final handover",
    ],
  },
];

/* -------------------------------------------------------------------------
   STAGE 1 ICON: Consultation (Two people talking at table with speech bubbles)
   ------------------------------------------------------------------------- */
function ConsultationIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 54 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Speech bubbles */}
      <path
        d="M22 8 C22 5.5 25 3.5 28.5 3.5 C32 3.5 35 5.5 35 8 C35 9.4 34.1 10.6 32.7 11.4 L33.5 14.5 L30.2 12.3 C29.6 12.4 29.1 12.5 28.5 12.5 C25 12.5 22 10.5 22 8 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Left person */}
      <circle cx="18" cy="22" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 37 C12 30.5 14 28 18 28 C22 28 24 30.5 24 37"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Right person (solid filled head accent matching screenshot) */}
      <circle cx="36" cy="22" r="4.5" fill="currentColor" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M30 37 C30 30.5 32 28 36 28 C40 28 42 30.5 42 37"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Table & Legs */}
      <path d="M8 37 H46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 37 V47" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M40 37 V47" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* -------------------------------------------------------------------------
   STAGE 2 ICON: Concept & Design (Mug with Ruler, Pencil, and Tools)
   ------------------------------------------------------------------------- */
function ConceptDesignIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 54 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Tools inside mug */}
      {/* 1. Ruler on the left with tick marks */}
      <rect x="18" y="5" width="5.5" height="17" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <line x1="18" y1="9" x2="21" y2="9" stroke="currentColor" strokeWidth="1.2" />
      <line x1="18" y1="13" x2="22" y2="13" stroke="currentColor" strokeWidth="1.2" />
      <line x1="18" y1="17" x2="21" y2="17" stroke="currentColor" strokeWidth="1.2" />

      {/* 2. Center pointed pencil / stylus */}
      <path d="M27.5 3 L25.5 7 L25.5 21 L29.5 21 L29.5 7 Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <line x1="27.5" y1="3" x2="27.5" y2="7" stroke="currentColor" strokeWidth="1" />

      {/* 3. Angled brush/stylus on the right */}
      <line x1="33" y1="6" x2="30.5" y2="21" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />

      {/* Mug body with rounded bottom */}
      <path
        d="M15 21 H35 V38 C35 42 32 45 28 45 H22 C18 45 15 42 15 38 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Mug handle on right */}
      <path
        d="M35 25 C40.5 25 41.5 35 35 36"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------
   STAGE 3 ICON: 3D Visualization (Fine-line isometric 3D wireframe cube)
   ------------------------------------------------------------------------- */
function VisualizationIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 54 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top Rhombus Face */}
      <path d="M27 5 L44 15 L27 25 L10 15 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Left Face */}
      <path d="M10 15 V35 L27 45 V25 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Right Face */}
      <path d="M44 15 V35 L27 45 V25 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/* -------------------------------------------------------------------------
   STAGE 4 ICON: Execution (Building facade with crane / hoist)
   ------------------------------------------------------------------------- */
function ExecutionIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 54 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Ground Line */}
      <line x1="6" y1="46" x2="48" y2="46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />

      {/* Building Body */}
      <rect x="10" y="22" width="22" height="24" stroke="currentColor" strokeWidth="1.5" />
      {/* Window grid slits */}
      <line x1="14" y1="28" x2="18" y2="28" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="22" y1="28" x2="26" y2="28" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="14" y1="36" x2="18" y2="36" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="22" y1="36" x2="26" y2="36" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />

      {/* Construction Mast / Crane Column */}
      <line x1="38" y1="8" x2="38" y2="46" stroke="currentColor" strokeWidth="1.5" />
      {/* Crane Top Jib */}
      <line x1="31" y1="8" x2="45" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Crane Cable and Hook Block */}
      <line x1="42" y1="8" x2="42" y2="16" stroke="currentColor" strokeWidth="1.2" />
      <rect x="40.5" y="16" width="3" height="4" stroke="currentColor" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

const STAGE_ICONS = [
  ConsultationIcon,
  ConceptDesignIcon,
  VisualizationIcon,
  ExecutionIcon,
];

export function ProcessPanel() {
  const [hoveredStep, setHoveredStep] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="w-full max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* The Main Dark Espresso Process Panel */}
      <div
        className="relative w-full bg-[#241811] text-[#FAF8F5] rounded-[18px] sm:rounded-[22px] p-5 sm:p-7 lg:p-8 shadow-[0_20px_50px_-15px_rgba(20,13,9,0.32)] overflow-hidden border border-white/[0.05]"
        role="region"
        aria-label="Design Temptation 4-Stage Methodology Showcase"
        data-testid="process-main-panel"
      >
        {/* ===================================================================
            CURVED DOTTED GOLD CONNECTOR (Desktop SVG Path + Loop + Focal Dot)
            Positioned cleanly behind stage icons and above text labels
            =================================================================== */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none z-0 hidden lg:block overflow-hidden"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1000 440"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
            preserveAspectRatio="none"
          >
            {/* 1. Small decorative tilted dashed loop above Stage 1 */}
            <ellipse
              cx="170"
              cy="34"
              rx="20"
              ry="11"
              transform="rotate(-15 170 34)"
              stroke="#D4B996"
              strokeWidth="1.4"
              strokeDasharray="2.5 5.5"
              fill="none"
              opacity="0.8"
            />

            {/* 2. Main curved dotted gold stroke traveling behind/around the 4 icons */}
            <path
              d="M 115 0 C 115 25, 75 45, 75 68 C 75 88, 95 90, 140 90 C 185 90, 230 96, 275 88 C 310 82, 335 84, 375 84 C 425 84, 465 58, 510 60 C 555 62, 570 82, 605 82 C 650 82, 700 90, 755 76 C 795 64, 820 40, 845 40 C 865 28, 878 38, 882 56 C 886 85, 878 120, 845 180"
              stroke="#D4B996"
              strokeWidth="1.4"
              strokeDasharray="3 6"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />

            {/* 3. Solid cream focal circle near Stage 4 (above & to right of building icon) */}
            <circle cx="845" cy="42" r="6.5" fill="#FAF8F5" />
          </svg>
        </div>

        {/* ===================================================================
            FOUR PROCESS STAGES (Horizontal Grid on Desktop, Vertical on Mobile)
            =================================================================== */}
        <RevealStagger
          staggerDelay={0.08}
          className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch"
        >
          {PROCESS_STAGES.map((stage, index) => {
            const isHovered = hoveredStep === stage.step;
            const Icon = STAGE_ICONS[index];

            return (
              <RevealItem key={stage.step} className="flex">
                <div
                  onMouseEnter={() => setHoveredStep(stage.step)}
                  onMouseLeave={() => setHoveredStep(null)}
                  onFocus={() => setHoveredStep(stage.step)}
                  onBlur={() => setHoveredStep(null)}
                  tabIndex={0}
                  aria-label={`Stage ${stage.step}: ${stage.title}`}
                  data-testid={`stage-${stage.step}`}
                  className={cn(
                    "group relative w-full text-left flex flex-col justify-between outline-none rounded-xl p-3.5 sm:p-5 bg-[#2B1D15]/75 border border-white/[0.07] select-none will-change-transform",
                    shouldReduceMotion
                      ? "transition-colors duration-150"
                      : "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hover:scale-[1.03] lg:focus-visible:scale-[1.03]",
                    "lg:hover:bg-[#332319] lg:hover:border-[#C5A880]/45 lg:hover:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.55),0_0_0_1px_rgba(197,168,128,0.18)] lg:hover:z-20",
                    "focus-visible:ring-1 focus-visible:ring-[#C5A880]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#241811]"
                  )}
                >
                  <div>
                    {/* 1. Stage Icon + Number */}
                    <div className="flex items-center justify-between mb-3.5">
                      <div className="relative w-11 h-11 flex items-center justify-start">
                        {isHovered && (
                          <div
                            aria-hidden="true"
                            className="hidden lg:block absolute -inset-2 rounded-full bg-radial from-[#D4B996]/30 via-[#D4B996]/10 to-transparent blur-xs pointer-events-none"
                          />
                        )}
                        <div
                          className={cn(
                            "relative z-10 transition-colors duration-300",
                            isHovered
                              ? "text-[#FAF2E6] lg:drop-shadow-[0_0_10px_rgba(212,185,150,0.45)]"
                              : "text-[#E6DDD3] lg:group-hover:text-white"
                          )}
                        >
                          <Icon className="w-10 h-10" />
                        </div>
                      </div>

                      <span className="font-mono text-[11px] tracking-[0.2em] text-[#C5A880]/85">
                        {stage.number}
                      </span>
                    </div>

                    {/* 2. Stage Heading */}
                    <h3
                      className={cn(
                        "font-serif text-[15px] sm:text-[16px] font-normal tracking-[0.15em] uppercase transition-colors duration-200 mb-1.5",
                        isHovered ? "text-[#FAF8F5]" : "text-[#EAE2D7] lg:group-hover:text-[#FAF8F5]"
                      )}
                    >
                      {stage.title}
                    </h3>

                    {/* 3. Concise Description */}
                    <p className="font-sans text-[12.5px] sm:text-[13px] text-[#B8ACA0] font-light leading-[1.55]">
                      {stage.description}
                    </p>
                  </div>

                  {/* 4. Compact Stage Deliverables (Always readable on all devices, zero layout shift) */}
                  <div className="pt-3 mt-3 border-t border-[#46362B]/70">
                    <ul className="space-y-1.5 text-[11.5px] sm:text-[12px] text-[#DFD6CC]/90 font-light">
                      {stage.details.map((detail, dIdx) => (
                        <li key={dIdx} className="flex items-center gap-2 leading-snug">
                          <span className="w-1 h-1 rounded-full bg-[#C5A880] shrink-0" aria-hidden="true" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </RevealItem>
            );
          })}
        </RevealStagger>

        {/* ===================================================================
            BOTTOM PANEL ELEMENTS (Studio Guidance & Consultation CTA)
            =================================================================== */}
        <div className="relative z-10 mt-6 sm:mt-8 pt-4 sm:pt-5 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-sans text-[11px] font-medium tracking-[0.24em] uppercase text-[#A69177] text-center sm:text-left select-none">
            FROM CONCEPT TO HANDOVER
          </p>

          {/* Bottom-right consultation CTA button */}
          <Link
            href="/contact"
            data-testid="process-consultation-btn"
            className="group inline-flex items-center justify-center h-[44px] w-full sm:w-auto px-6 rounded-[14px] bg-[#D4B58E] hover:bg-[#DFC39F] active:scale-[0.985] text-[#241811] font-sans text-[13px] font-medium tracking-normal transition-all duration-300 shadow-[0_4px_16px_rgba(212,181,142,0.22)] hover:shadow-[0_6px_22px_rgba(212,181,142,0.35)] cursor-pointer"
          >
            <span>Book a free consultation</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
