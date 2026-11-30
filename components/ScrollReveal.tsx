"use client";

import React, { createContext, useContext, useRef, useState, useEffect } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

const ARCHITECTURAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const RevealStaggerContext = createContext<boolean>(true);

/**
 * Reliable viewport visibility hook using IntersectionObserver + passive scroll/resize
 * bounding-rect check. Reveals elements when they enter the viewport (or are already
 * above/inside it), without blindly revealing off-screen sections via a premature timer.
 */
function useReliableReveal(ref: React.RefObject<HTMLDivElement | null>): boolean {
  const shouldReduceMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion) {
      setIsVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof window === "undefined") {
      setIsVisible(true);
      return;
    }

    const checkRect = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Reveal when element enters the viewport (bottom 96%) or is already scrolled past
      if (rect.top <= vh * 0.96) {
        setIsVisible(true);
        return true;
      }
      return false;
    };

    if (checkRect()) return;

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top <= (window.innerHeight || 800) * 0.96)) {
            setIsVisible(true);
            observer?.disconnect();
          }
        },
        { rootMargin: "0px 0px -32px 0px", threshold: 0.01 }
      );
      observer.observe(el);
    }

    const onScrollOrResize = () => {
      if (checkRect()) {
        window.removeEventListener("scroll", onScrollOrResize);
        window.removeEventListener("resize", onScrollOrResize);
        observer?.disconnect();
      }
    };
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [ref, shouldReduceMotion]);

  return shouldReduceMotion ? true : isVisible;
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}

/**
 * Calm, GPU-composited scroll-triggered fade + upward reveal.
 * Respects prefers-reduced-motion and guarantees visibility.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 14,
  duration = 0.55,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isVisible = useReliableReveal(ref);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{
        duration,
        delay: isVisible ? delay : 0,
        ease: ARCHITECTURAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface RevealImageProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Subtle fade, upward movement, and gentle scale settle for architectural imagery.
 */
export function RevealImage({ children, className, delay = 0 }: RevealImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isVisible = useReliableReveal(ref);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12, scale: 1.02 }}
      animate={isVisible ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 12, scale: 1.02 }}
      transition={{
        duration: 0.65,
        delay: isVisible ? delay : 0,
        ease: ARCHITECTURAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface RevealMaskProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Cinematic mask-based architectural image reveal with gentle scale settle.
 */
export function RevealMask({ children, className, delay = 0 }: RevealMaskProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isVisible = useReliableReveal(ref);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{
        opacity: 0.85,
        clipPath: "inset(7% 0% 0% 0%)",
        scale: 1.035,
      }}
      animate={
        isVisible
          ? {
              opacity: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              scale: 1,
            }
          : {
              opacity: 0.85,
              clipPath: "inset(7% 0% 0% 0%)",
              scale: 1.035,
            }
      }
      transition={{
        duration: 0.72,
        delay: isVisible ? delay : 0,
        ease: ARCHITECTURAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}

/**
 * Subtle architectural parallax for selected imagery.
 * Automatically disabled on mobile (< 768px) and when prefers-reduced-motion is set.
 */
export function ParallaxFrame({
  children,
  className,
  offset = 16,
}: ParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion || !isDesktop ? [0, 0] : [-offset, offset]
  );

  return (
    <div ref={containerRef} className={className}>
      <motion.div
        style={{ y }}
        className="w-full h-full will-change-transform scale-[1.04]"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface RevealStaggerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

/**
 * Coordinates staggered entrance for grouped cards, steps, or items.
 * Shares visibility via context so dynamically loaded children (e.g. API projects)
 * never get stuck at opacity: 0.
 */
export function RevealStagger({
  children,
  className,
  staggerDelay = 0.06,
}: RevealStaggerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isVisible = useReliableReveal(ref);

  if (shouldReduceMotion) {
    return (
      <RevealStaggerContext.Provider value={true}>
        <div className={className}>{children}</div>
      </RevealStaggerContext.Provider>
    );
  }

  return (
    <RevealStaggerContext.Provider value={isVisible}>
      <motion.div
        ref={ref}
        initial="hidden"
        animate={isVisible ? "visible" : "hidden"}
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: staggerDelay,
            },
          },
        }}
        className={className}
      >
        {children}
      </motion.div>
    </RevealStaggerContext.Provider>
  );
}

interface RevealItemProps {
  children: React.ReactNode;
  className?: string;
  y?: number;
}

export function RevealItem({ children, className, y = 14 }: RevealItemProps) {
  const shouldReduceMotion = useReducedMotion();
  const parentVisible = useContext(RevealStaggerContext);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={parentVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{
        duration: 0.52,
        ease: ARCHITECTURAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
