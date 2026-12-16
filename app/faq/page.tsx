import type { Metadata } from "next";
import Link from "next/link";
import { House } from "lucide-react";
import { FAQS } from "@/data/faqs";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FAQClient } from "./FAQClient";
import { buildBreadcrumbSchema } from "@/lib/site";

export const metadata: Metadata = {
  title: "Interior Design & Turnkey Execution FAQs",
  description:
    "Answers to common questions on DESIGN TEMPTATION's interior design process, turnkey execution timelines, project pricing, and Bengaluru studio consultations.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "Interior Design & Turnkey Execution FAQs | DESIGN TEMPTATION",
    description:
      "Answers to common questions on DESIGN TEMPTATION's interior design process, turnkey execution timelines, project pricing, and Bengaluru studio consultations.",
    type: "website",
    url: "/faq",
    images: [
      {
        url: "/images/hero/hero-cinematic.jpg",
        width: 1920,
        height: 1080,
        alt: "DESIGN TEMPTATION Frequently Asked Questions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interior Design & Turnkey Execution FAQs | DESIGN TEMPTATION",
    description:
      "Answers to common questions on DESIGN TEMPTATION's interior design process, turnkey execution timelines, project pricing, and Bengaluru studio consultations.",
    images: ["/images/hero/hero-cinematic.jpg"],
  },
};

export default function FAQPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#171615]">
      {/* FAQ Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([faqSchema, breadcrumbSchema]) }}
      />

      <Header />

      <main className="flex-1 pt-[68px] sm:pt-[72px]">
        {/* Editorial Hero Header */}
        <section className="relative bg-[#F4F1EA] border-b border-[#ECE7DF] py-14 sm:py-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-6">
            <div className="flex items-center justify-start">
              <Link
                href="/"
                aria-label="Go to homepage"
                title="Go to homepage"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#DFD9CF] bg-white/80 text-[#5A5752] hover:text-[#171615] hover:border-[#C5A880] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171615] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F1EA]"
              >
                <House className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-4 max-w-3xl">
              <div className="flex items-center gap-3">
                <span className="w-8 h-px bg-[#C5A880]" aria-hidden="true" />
                <p className="text-[11px] font-sans tracking-[0.28em] uppercase text-[#C5A880] font-medium">
                  Client Assistance &amp; Clarity
                </p>
              </div>

              <h1 className="font-serif text-[34px] sm:text-5xl lg:text-[58px] text-[#171615] font-light tracking-tight leading-[1.08]">
                Frequently Asked <span className="italic text-[#8C7A65]">Questions</span>
              </h1>

              <p className="max-w-2xl text-[15px] sm:text-base text-[#5A5752] font-light leading-relaxed">
                Clear answers regarding our interior design disciplines, 3D visualization workflow,
                project pricing, and turnkey execution in Bengaluru.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive FAQ Client */}
        <section className="py-14 sm:py-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <FAQClient faqs={FAQS} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
