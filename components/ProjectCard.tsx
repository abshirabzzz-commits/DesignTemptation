"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Project } from "@/types";
import { RevealMask } from "./ScrollReveal";

interface ProjectCardProps {
  project: Project;
  priority?: boolean;
  aspectRatioClass?: string;
  index?: number;
}

export function ProjectCard({
  project,
  priority = false,
  aspectRatioClass = "aspect-[16/11]",
  index,
}: ProjectCardProps) {
  const [imageError, setImageError] = useState(false);
  const imageSrc = project.coverImage || project.image;
  const imageAlt = project.imageAlt || `${project.title} - ${project.location}`;
  const descriptionText = project.shortDescription || project.description;

  // Reset error state if image source updates
  React.useEffect(() => {
    setImageError(false);
  }, [imageSrc]);

  const hasValidImage = Boolean(imageSrc && imageSrc.trim().length > 0 && !imageError);

  return (
    <article className="group flex flex-col bg-white border border-[#ECE7DF] p-3.5 sm:p-5 hover:border-[#171615]/35 hover:shadow-[0_8px_24px_rgba(23,22,21,0.06)] active:scale-[0.995] transition-all duration-300 h-full">
      {/* Visual Image Block */}
      <Link
        href={`/projects/${project.slug}`}
        className={`block relative ${aspectRatioClass} w-full overflow-hidden bg-[#ECE7DF] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#171615]`}
        aria-label={`View project ${project.title}`}
      >
        {hasValidImage ? (
          <RevealMask className="w-full h-full relative" delay={(index ?? 0) * 0.05}>
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
              onError={() => setImageError(true)}
            />
          </RevealMask>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#F4F1EA] border border-[#ECE7DF]">
            <span className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8C877E]">
              {project.category}
            </span>
            <span className="font-serif text-base sm:text-lg text-[#171615] font-light pt-1">
              {project.title}
            </span>
          </div>
        )}

        {index !== undefined && (
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#FAF8F5]/95 border border-[#ECE7DF]/80 text-[10px] font-mono tracking-widest text-[#171615]">
            0{index + 1}
          </div>
        )}
      </Link>

      {/* Project Metadata & Typography */}
      <div className="flex-1 flex flex-col justify-between space-y-3 pt-3.5">
        <div className="space-y-1.5">
          {/* Category & Location */}
          <div className="flex items-center justify-between text-xs sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#8C877E] font-medium min-h-[18px]">
            <span>{project.category}</span>
            {project.location ? (
              <span className="text-[#8C877E]/80">{project.location}</span>
            ) : (
              <span className="text-[#8C877E]/70 font-sans tracking-[0.16em]">Private Commission</span>
            )}
          </div>

          {/* Project Title with consistent reserved baseline */}
          <h3 className="font-serif text-[21px] sm:text-2xl text-[#171615] font-light leading-snug group-hover:text-[#5A5752] transition-colors min-h-[56px] sm:min-h-[62px] flex items-start">
            <Link href={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>

          {/* Short Description — Natural readable flow without premature truncation */}
          {descriptionText && (
            <p className="text-[14px] sm:text-[13px] text-[#5A5752] font-light leading-relaxed">
              {descriptionText}
            </p>
          )}
        </div>

        {/* View Project Action (Secondary Action) */}
        <div className="pt-3 border-t border-[#ECE7DF]">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-[13px] sm:text-xs uppercase tracking-[0.16em] font-semibold sm:font-medium text-[#171615] group-hover:text-[#5A5752] transition-colors py-1.5 min-h-[42px] sm:min-h-0"
          >
            <span>View Project</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
