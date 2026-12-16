import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import { AboutPreview } from "@/components/AboutPreview";
import { StatsSection } from "@/components/StatsSection";
import { ServicesPreview } from "@/components/ServicesPreview";
import { ProcessSection } from "@/components/ProcessSection";
import { EstimateCTA } from "@/components/EstimateCTA";
import { BeforeAfter } from "@/components/BeforeAfter";
import { FAQPreview } from "@/components/FAQPreview";
import { FinalCTA } from "@/components/FinalCTA";
import { MovingReviews } from "@/components/MovingReviews";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    absolute: "DESIGN TEMPTATION | Interior Designers in Bengaluru",
  },
  description:
    "Luxury residential and commercial interior design, architecture, and turnkey execution in Bengaluru by DESIGN TEMPTATION. Book a studio consultation.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "DESIGN TEMPTATION | Interior Designers in Bengaluru",
    description:
      "Luxury residential and commercial interior design, architecture, and turnkey execution in Bengaluru by DESIGN TEMPTATION. Book a studio consultation.",
    url: "/",
    images: [
      {
        url: "/images/hero/hero-cinematic.jpg",
        width: 1920,
        height: 1080,
        alt: "DESIGN TEMPTATION — Interior Designers in Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DESIGN TEMPTATION | Interior Designers in Bengaluru",
    description:
      "Luxury residential and commercial interior design, architecture, and turnkey execution in Bengaluru by DESIGN TEMPTATION. Book a studio consultation.",
    images: ["/images/hero/hero-cinematic.jpg"],
  },
};

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#171615] overflow-x-clip">
      {/* 1. Header Navigation */}
      <Header />

      <main className="flex-1">
        {/* 1. HOME — Hero + Consultation Form */}
        <Hero />

        {/* 2. REVIEW — Client Reviews */}
        <MovingReviews />

        {/* 3. DOWNLOAD GUIDE — Design Guide CTA */}
        <EstimateCTA />

        {/* 4. SERVICE — Services Preview */}
        <ServicesPreview />

        {/* 5. Remaining Homepage Sections in Relative Order */}
        <AboutPreview />
        <StatsSection />
        <ProjectShowcase />
        <BeforeAfter />
        <ProcessSection />
        <FAQPreview />
        <FinalCTA />
      </main>

      {/* 13. Footer */}
      <Footer />
    </div>
  );
}
