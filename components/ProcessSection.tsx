"use client";

import React from "react";
import { ProcessPanel } from "@/components/ProcessPanel";
import { Reveal } from "@/components/ScrollReveal";

export function ProcessSection() {
  return (
    <section id="process" className="py-10 sm:py-16 lg:py-18 bg-[#FAF8F5] border-b border-[#ECE7DF] relative overflow-x-clip">
      <div className="space-y-5 sm:space-y-8">
        {/* Centered Methodology & Our Process Header */}
        <Reveal className="text-center space-y-1.5 px-4">
          <p className="font-sans text-[11px] sm:text-[12px] font-medium tracking-[0.28em] uppercase text-[#8C877E]">
            METHODOLOGY
          </p>
          <h2 className="font-serif text-[30px] sm:text-[44px] lg:text-[50px] text-[#1C1917] font-light tracking-[-0.015em] leading-[1.08]">
            Our Process
          </h2>
        </Reveal>

        {/* Main Dark Espresso Process Panel with Curved Dotted Gold Connector */}
        <ProcessPanel />
      </div>
    </section>
  );
}

export default ProcessSection;
