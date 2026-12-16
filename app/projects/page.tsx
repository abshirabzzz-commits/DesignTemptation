import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PROJECTS } from "@/data/content";
import { ProjectsGallery } from "@/components/ProjectsGallery";
import { fetchProjectsFromBackend } from "@/lib/projects";
import { buildBreadcrumbSchema } from "@/lib/site";
import { Project } from "@/types";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Interior Design & Architecture Portfolio in Bengaluru",
  description:
    "Explore completed residential apartments, villas, and bespoke interiors in Bengaluru by DESIGN TEMPTATION, crafted with walnut joinery and natural light.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    title: "Interior Design & Architecture Portfolio in Bengaluru | DESIGN TEMPTATION",
    description:
      "Explore completed residential apartments, villas, and bespoke interiors in Bengaluru by DESIGN TEMPTATION.",
    url: "/projects",
    images: [
      {
        url: "/images/projects/chevron-walnut-06.jpg",
        width: 1600,
        height: 1100,
        alt: "DESIGN TEMPTATION Architectural Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interior Design & Architecture Portfolio in Bengaluru | DESIGN TEMPTATION",
    description:
      "Explore completed residential apartments, villas, and bespoke interiors in Bengaluru by DESIGN TEMPTATION.",
    images: ["/images/projects/chevron-walnut-06.jpg"],
  },
};

async function getLiveProjects(): Promise<Project[]> {
  const result = await fetchProjectsFromBackend();
  if (result.ok) {
    return result.data;
  }
  return PROJECTS;
}

export default async function ProjectsPage() {
  const liveProjects = await getLiveProjects();
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#171615]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Header />

      <main className="flex-1 pt-28 sm:pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-12 sm:space-y-16">
          {/* Breadcrumb Navigation */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8C877E] hover:text-[#171615] transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Back to Home</span>
            </Link>
          </div>

          {/* Page Header */}
          <div className="border-b border-[#ECE7DF] pb-8 space-y-3">
            <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.28em] uppercase text-[#8C877E] font-medium">
              PORTFOLIO
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#171615] font-light leading-[1.1] tracking-tight">
              Our Projects
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-[#5A5752] font-light leading-relaxed pt-2">
              A selection of spaces shaped through thoughtful design, material, light and functionality.
            </p>
          </div>

          {/* Interactive Filterable Projects Grid */}
          <ProjectsGallery initialProjects={liveProjects} />

          {/* Bottom Commissioning CTA */}
          <section className="bg-[#171615] text-[#FAF8F5] p-8 sm:p-12 lg:p-14 border border-[#ECE7DF] flex flex-col md:flex-row md:items-center justify-between gap-8 mt-16">
            <div className="space-y-2 max-w-xl">
              <p className="text-[10px] font-sans tracking-[0.25em] uppercase text-[#DFD9CF]">
                COMMISSIONING
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#FAF8F5]">
                Have a project in mind?
              </h2>
              <p className="text-xs sm:text-sm text-[#DFD9CF]/80 font-light leading-relaxed">
                We accept commissions across Bengaluru and pan-India for private residences, architectural developments, and bespoke turnkey execution.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#FAF8F5] text-[#171615] text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#FAF8F5]/90 transition-colors shrink-0 group"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
