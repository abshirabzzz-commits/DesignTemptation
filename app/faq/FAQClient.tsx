"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, ArrowRight, MessageCircle } from "lucide-react";
import { FAQItem } from "@/data/faqs";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { buildWhatsAppUrl } from "@/lib/site-settings";

interface FAQClientProps {
  faqs: FAQItem[];
}

export function FAQClient({ faqs }: FAQClientProps) {
  const settings = useSiteSettings();
  const whatsappHref = buildWhatsAppUrl(
    settings.phone,
    "Hello Design Temptation! I have a question about your interior design services."
  );

  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* Continuous Editorial FAQ Accordion List */}
      <div className="divide-y divide-[#ECE7DF] border-y border-[#ECE7DF] bg-white px-5 sm:px-8">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          const contentId = `faq-full-panel-${faq.id}`;
          const buttonId = `faq-full-btn-${faq.id}`;

          return (
            <div key={faq.id} className="py-1">
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={contentId}
                onClick={() => toggle(faq.id)}
                className="w-full min-h-[56px] py-5 sm:py-6 flex items-center justify-between gap-4 text-left group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#171615] cursor-pointer"
              >
                <span
                  className={`font-serif text-[18px] sm:text-[21px] transition-colors leading-snug pr-2 ${
                    isOpen
                      ? "text-[#171615] font-normal"
                      : "text-[#171615] font-light group-hover:text-[#8C7A65]"
                  }`}
                >
                  {faq.question}
                </span>

                <span
                  className={`shrink-0 flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-300 motion-reduce:transition-none ${
                    isOpen
                      ? "border-[#171615] bg-[#171615] text-[#FAF8F5]"
                      : "border-[#ECE7DF] text-[#5A5752] group-hover:border-[#C5A880] group-hover:text-[#171615]"
                  }`}
                >
                  <Plus
                    aria-hidden="true"
                    className={`w-4 h-4 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  />
                </span>
              </button>

              <div
                id={contentId}
                role="region"
                aria-labelledby={buttonId}
                className={`grid transition-all duration-300 ease-out motion-reduce:transition-none ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="pb-6 pr-8 text-[14.5px] sm:text-[15px] text-[#5A5752] font-light leading-relaxed max-w-3xl">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Contact / WhatsApp CTA */}
      <div className="p-8 sm:p-12 bg-[#171615] text-[#FAF8F5] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-2.5 max-w-xl">
          <div className="flex items-center gap-3">
            <span className="w-7 h-px bg-[#C5A880]" aria-hidden="true" />
            <span className="text-[11px] uppercase tracking-[0.26em] text-[#C5A880] font-medium">
              Need Further Assistance?
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#FAF8F5] font-light leading-snug">
            Have a question specific to your space or timeline?
          </h2>
          <p className="text-sm sm:text-[15px] text-[#9E9388] font-light leading-relaxed">
            Every architectural and interior commission begins with a conversation. Reach out to
            our Bengaluru studio directly or chat with us on WhatsApp.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#C5A880] text-[#171615] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4B58E] transition-colors"
          >
            <span>Contact Atelier</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full border border-white/20 text-[#FAF8F5] text-xs uppercase tracking-[0.16em] font-medium hover:border-[#C5A880] hover:text-[#D4B58E] transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
