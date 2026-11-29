"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, Search } from "lucide-react";
import { BRAND, DESKTOP_NAV_ITEMS, MOBILE_NAV_ITEMS } from "@/data/content";
import { AccountMenu } from "./AccountMenu";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === "/";
  const isTransparent = isHome && !isScrolled && !mobileMenuOpen;

  useEffect(() => {
    const handleScroll = () => {
      const hero = document.getElementById("hero-showcase");
      if (hero) {
        const heroBottom = hero.getBoundingClientRect().bottom;
        setIsScrolled(heroBottom <= 80);
      } else {
        setIsScrolled(window.scrollY > 40);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        id="top"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out ${
          isTransparent
            ? "bg-gradient-to-b from-black/80 via-black/35 to-transparent border-b border-white/10"
            : "bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#ECE7DF] shadow-[0_2px_16px_rgba(0,0,0,0.03)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-[68px] sm:h-[72px] flex items-center justify-between">
          {/* Brand Identity Block: [Logo Icon] | DESIGN TEMPTATION / INTERIORS & ARCHITECTURE */}
          <Link
            href="/"
            className="group flex items-center focus:outline-none focus-visible:ring-1 focus-visible:ring-[#171615] shrink-0"
            aria-label="DESIGN TEMPTATION - INTERIORS & ARCHITECTURE - Homepage"
          >
            {/* Official Logo: uploaded asset, natural blend, adapts to transparent header */}
            <div
              className={`relative flex items-center justify-center shrink-0 w-[36px] sm:w-[38px] lg:w-[40px] h-[32px] sm:h-[34px] lg:h-[36px] transition-all duration-300 ${
                isTransparent ? "brightness-0 invert opacity-95" : ""
              }`}
            >
              <Image
                src={BRAND.logo}
                alt="DESIGN TEMPTATION"
                width={354}
                height={297}
                priority
                className="w-full h-full object-contain shrink-0"
              />
            </div>

            {/* Thin subtle vertical divider */}
            <div
              className={`h-6.5 sm:h-7 w-[1px] shrink-0 self-center ml-2.5 sm:ml-4 mr-2.5 sm:mr-4 transition-colors duration-300 ${
                isTransparent ? "bg-white/25" : "bg-[#DFD9CF]"
              }`}
              aria-hidden="true"
            />

            {/* Brand Text Block */}
            <div className="flex flex-col justify-center select-none">
              <span
                className={`font-sans text-[13px] sm:text-[14px] font-semibold tracking-[0.14em] sm:tracking-[0.18em] uppercase leading-[1.12] transition-colors duration-300 ${
                  isTransparent ? "text-[#FAF8F5]" : "text-[#171615]"
                }`}
              >
                DESIGN TEMPTATION
              </span>
              <span
                className={`font-sans text-[10px] sm:text-[8.5px] lg:text-[9px] font-medium tracking-[0.18em] sm:tracking-[0.24em] uppercase leading-tight pt-0.5 sm:pt-1 transition-colors duration-300 ${
                  isTransparent ? "text-[#DFD9CF]" : "text-[#8C877E]"
                }`}
              >
                INTERIORS &amp; ARCHITECTURE
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className={`hidden md:flex items-center space-x-3.5 lg:space-x-5 xl:space-x-7 text-[11.5px] lg:text-[12.5px] xl:text-[13px] tracking-[0.07em] lg:tracking-[0.09em] uppercase font-normal whitespace-nowrap transition-colors duration-300 ${
              isTransparent ? "text-[#FAF8F5]/90" : "text-[#32302D]"
            }`}
            aria-label="Main Navigation"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`relative py-1.5 transition-colors duration-200 ${
                    isTransparent
                      ? isActive
                        ? "text-white font-medium"
                        : "text-[#FAF8F5]/80 hover:text-white"
                      : isActive
                      ? "text-[#171615] font-semibold"
                      : "text-[#32302D] hover:text-[#171615]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className={`absolute bottom-0 left-0 right-0 h-[2px] transition-all ${
                        isTransparent ? "bg-[#C5A880]" : "bg-[#171615]"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA, Search & Account Menu */}
          <div className="hidden md:flex items-center space-x-3 lg:space-x-3.5">
            <Link
              href="/projects"
              aria-label="Search and Explore Projects"
              className={`p-2 rounded-full transition-colors duration-200 ${
                isTransparent
                  ? "text-white/80 hover:text-white hover:bg-white/10"
                  : "text-[#32302D] hover:text-[#171615] hover:bg-black/5"
              }`}
            >
              <Search className="w-4 h-4 stroke-[1.75]" />
            </Link>

            <AccountMenu isDark={isTransparent} />
          </div>

          {/* Mobile Right Controls: Account Icon + Hamburger */}
          <div className="md:hidden flex items-center space-x-1 -mr-1.5">
            <AccountMenu isDark={isTransparent} />

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none cursor-pointer transition-colors duration-200 ${
                isTransparent ? "text-white" : "text-[#171615]"
              }`}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 stroke-[2]" />
              ) : (
                <Menu className="w-6 h-6 stroke-[2]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        id="mobile-navigation"
        className={`fixed inset-0 z-40 bg-[#FAF8F5] transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] md:hidden flex flex-col justify-between pt-22 pb-8 px-6 overflow-y-auto ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto translate-y-0"
            : "opacity-0 pointer-events-none -translate-y-4"
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="space-y-6 pt-2">
          <p className="text-[11px] tracking-[0.25em] text-[#8C877E] uppercase font-semibold">
            Navigation
          </p>
          <nav className="flex flex-col space-y-2" aria-label="Mobile Navigation">
            {MOBILE_NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="font-serif text-xl sm:text-2xl text-[#171615] hover:text-[#8C877E] transition-colors duration-200 flex items-center justify-between py-2 border-b border-[#ECE7DF]/70"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-4 h-4 text-[#8C877E] stroke-[1.5]" />
              </Link>
            ))}
          </nav>
        </div>

        <div className="space-y-4 pt-4 border-t border-[#ECE7DF] mt-4">
          <AccountMenu mobile />

          <Link
            href="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="btn-primary w-full !h-12 text-xs font-semibold tracking-[0.16em]"
          >
            START A PROJECT
          </Link>

          <div className="space-y-1 text-xs text-[#8C877E] font-light text-center">
            <p className="tracking-wide">{BRAND.location}</p>
            <p className="tracking-wide">{BRAND.email}</p>
          </div>
        </div>
      </div>
    </>
  );
}
