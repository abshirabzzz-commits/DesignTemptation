"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFeaturedProjects } from "@/data/content";
import { ProjectCard } from "@/components/ProjectCard";
import { fetchProjectsFromBackend } from "@/lib/projects";
import { Project } from "@/types";
import { Reveal, RevealStagger, RevealItem } from "./ScrollReveal";

export function ProjectShowcase() {
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>(() => getFeaturedProjects());

  useEffect(() => {
    let isMounted = true;
    async function loadFeatured() {
      const result = await fetchProjectsFromBackend({ featured: true });
      if (result.ok && isMounted) {
        setFeaturedProjects(result.data);
      }
    }
    loadFeatured();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section id="projects" className="py-12 sm:py-18 lg:py-22 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8 sm:space-y-12">
        {/* Section Heading with Editorial Polish */}
        <Reveal className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-b border-[#ECE7DF] pb-4">
          <div className="space-y-1">
            <p className="text-xs sm:text-[11px] font-sans tracking-[0.22em] sm:tracking-[0.28em] uppercase text-[#8C877E] font-medium">
              PORTFOLIO
            </p>
            <h2 className="font-serif text-[28px] sm:text-4xl lg:text-5xl font-light text-[#171615] tracking-tight">
              Selected Projects
            </h2>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-[13px] sm:text-xs uppercase tracking-[0.16em] font-semibold sm:font-medium text-[#171615] hover:text-[#5A5752] transition-colors py-1.5 min-h-[40px] sm:min-h-0 group self-start sm:self-auto"
          >
            <span>View All Projects</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>

        {/* Balanced Editorial 3-Project Grid */}
        <RevealStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          {featuredProjects.map((project, idx) => (
            <RevealItem key={project.id} className="h-full">
              <ProjectCard
                project={project}
                priority={idx === 0}
                aspectRatioClass="aspect-[16/11]"
                index={idx}
              />
            </RevealItem>
          ))}
        </RevealStagger>

        {/* Bottom Secondary Action Button */}
        <div className="text-center pt-2">
          <Link
            href="/projects"
            className="btn-secondary group w-full max-w-[320px] sm:w-auto inline-flex justify-center mx-auto"
          >
            <span>Explore Complete Portfolio</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
