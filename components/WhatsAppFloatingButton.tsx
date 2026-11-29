"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { buildWhatsAppUrl } from "@/lib/site-settings";

export const WHATSAPP_PHONE_NUMBER = "918951022421";
export const WHATSAPP_PREFILLED_MESSAGE =
  "Hello Design Temptation! I'm interested in your interior design services. I'd like to discuss my project. Could you please assist me?";

export const WHATSAPP_REDIRECT_URL = `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
  WHATSAPP_PREFILLED_MESSAGE
)}`;

/**
 * Official WhatsApp vector logo icon.
 * Features the signature speech bubble with phone handset cutout.
 */
function WhatsAppIcon({ className = "w-7 h-7 sm:w-8 sm:h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* WhatsApp Speech Bubble Shape */}
      <path
        fill="#FFFFFF"
        d="M16 2C8.268 2 2 8.268 2 16c0 2.724.774 5.268 2.112 7.425L2.054 29.946l6.757-1.979A13.918 13.918 0 0016 30c7.732 0 14-6.268 14-14S23.732 2 16 2z"
      />
      {/* WhatsApp Telephone Receiver Cutout */}
      <path
        fill="#25D366"
        d="M23.36 19.176c-.4-.2-2.368-1.168-2.736-1.304-.368-.136-.632-.2-.9.2-.268.4-1.032 1.304-1.264 1.568-.232.268-.468.3-.868.1-.4-.2-1.692-.624-3.22-1.988-1.192-1.064-1.996-2.376-2.228-2.776-.232-.4-.024-.616.176-.816.18-.18.4-.468.6-.7.2-.232.268-.4.4-.668.136-.268.068-.5-.032-.7-.1-.2-.9-2.172-1.236-2.976-.328-.78-.66-1.168-.904-1.168-.232 0-.5 0-.768 0-.268 0-.7.1-.868.268-.4.4-1.4 1.372-1.4 3.344 0 1.972 1.436 3.876 1.636 4.144.2.268 2.824 4.312 6.84 6.044.956.412 1.7.66 2.28.844.96.304 1.832.26 2.52.16.768-.112 2.368-.968 2.7-1.9.336-.936.336-1.736.236-1.9-.1-.168-.368-.268-.768-.468z"
      />
    </svg>
  );
}

export function WhatsAppFloatingButton() {
  const pathname = usePathname();
  const settings = useSiteSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.phone, WHATSAPP_PREFILLED_MESSAGE);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    const checkFooterVisibility = () => {
      const footer = document.querySelector("footer");
      if (!footer) {
        setIsFooterVisible(false);
        return;
      }
      const rect = footer.getBoundingClientRect();
      const visible = rect.top < window.innerHeight - 24 && rect.bottom > 0;
      setIsFooterVisible(visible);
    };

    checkFooterVisibility();
    const footer = document.querySelector("footer");
    const observer = footer
      ? new IntersectionObserver(
          ([entry]) => {
            setIsFooterVisible(entry.isIntersecting);
          },
          { threshold: 0.01 }
        )
      : null;

    if (footer && observer) observer.observe(footer);
    window.addEventListener("scroll", checkFooterVisibility, { passive: true });
    window.addEventListener("resize", checkFooterVisibility, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", checkFooterVisibility);
      window.removeEventListener("resize", checkFooterVisibility);
    };
  }, [pathname]);

  // Hide on admin routes to prevent overlapping with management controls
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <aside
      aria-label="Contact via WhatsApp"
      aria-hidden={isFooterVisible}
      className={`fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 flex items-center justify-end pointer-events-none pb-[env(safe-area-inset-bottom,0px)] pr-[env(safe-area-inset-right,0px)] select-none transition-all duration-300 ${
        isFooterVisible ? "opacity-0 translate-y-2 scale-95" : "opacity-100 translate-y-0 scale-100"
      }`}
      data-testid="whatsapp-floating-container"
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isFooterVisible ? -1 : undefined}
        aria-label="Chat with us on WhatsApp"
        title="Chat with us on WhatsApp"
        data-testid="whatsapp-floating-button"
        className={`group relative flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] rounded-full ${
          isFooterVisible ? "pointer-events-none" : "pointer-events-auto"
        }`}
      >
        {/* Accessible Floating Desktop Tooltip (Revealed on hover) */}
        <span
          role="tooltip"
          className="hidden md:inline-flex items-center absolute right-[calc(100%+14px)] px-3.5 py-1.5 rounded-full bg-[#1C1917]/95 text-[#FAF8F5] text-[12px] font-sans font-medium tracking-wide shadow-[0_4px_16px_rgba(0,0,0,0.22)] border border-white/10 whitespace-nowrap backdrop-blur-md opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 ease-out select-none pointer-events-none"
        >
          Chat with us on WhatsApp
        </span>

        {/* Ambient Warm Pulse Aura */}
        <span
          className="absolute inset-0 rounded-full bg-[#25D366] opacity-30 blur-xs group-hover:opacity-45 transition-opacity duration-300 pointer-events-none"
          aria-hidden="true"
        />

        {/* Premium Circular Button */}
        <div className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20BA5A] active:bg-[#1EAE54] flex items-center justify-center shadow-[0_4px_18px_rgba(37,211,102,0.4),0_2px_8px_rgba(0,0,0,0.15)] hover:shadow-[0_6px_28px_rgba(37,211,102,0.55),0_4px_12px_rgba(0,0,0,0.22)] transition-all duration-300 ease-out hover:scale-108 active:scale-95 cursor-pointer border border-white/25">
          <WhatsAppIcon className="w-7.5 h-7.5 sm:w-8 sm:h-8 transition-transform duration-300 group-hover:scale-105 drop-shadow-xs" />
        </div>
      </a>
    </aside>
  );
}

export default WhatsAppFloatingButton;
