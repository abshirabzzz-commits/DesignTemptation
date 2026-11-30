"use client";

import React, { useState, ChangeEvent, FormEvent } from "react";
import { ArrowRight, CheckCircle2, AlertCircle, Loader2, ChevronDown } from "lucide-react";

interface HeroFormState {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  projectType: string;
}

interface HeroFormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  city?: string;
  projectType?: string;
  general?: string;
}

const HERO_PROJECT_TYPES = [
  "Residential Interior",
  "Commercial Interior",
  "Architecture",
  "Turnkey Execution",
] as const;

const INITIAL_STATE: HeroFormState = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  projectType: "",
};

function isValidIndianMobile(rawPhone: string): boolean {
  let digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  } else if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  return /^[6-9]\d{9}$/.test(digits);
}

export function HeroConsultationForm({ idPrefix = "hero" }: { idPrefix?: string }) {
  const [formData, setFormData] = useState<HeroFormState>(INITIAL_STATE);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<HeroFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isEmailDelayed, setIsEmailDelayed] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof HeroFormErrors] || errors.general) {
      setErrors((prev) => ({ ...prev, [name]: undefined, general: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: HeroFormErrors = {};

    if (!formData.fullName.trim()) {
      nextErrors.fullName = "Please enter your name.";
    }

    if (!formData.phone.trim()) {
      nextErrors.phone = "Mobile number is required.";
    } else if (!isValidIndianMobile(formData.phone)) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!emailRegex.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!formData.city.trim()) {
      nextErrors.city = "City is required.";
    }

    if (!formData.projectType) {
      nextErrors.projectType = "Please select a project type.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const payload: Record<string, string> = {
        full_name: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        project_location: formData.city.trim(),
        project_type: formData.projectType,
        source: "estimate_request",
      };
      if (honeypot) {
        payload._hp_website = honeypot;
      }

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json().catch(() => null);

      if (res.ok && result?.success) {
        setIsEmailDelayed(result?.emailSent === false || result?.deliveryAlert === "EMAIL_DELAYED");
        setIsSuccess(true);
      } else if (res.status === 400 && result?.errors) {
        const backendErrors: HeroFormErrors = {};
        const pick = (v: unknown) => (Array.isArray(v) ? v[0] : typeof v === "string" ? v : undefined);
        if (result.errors.full_name) backendErrors.fullName = pick(result.errors.full_name);
        if (result.errors.phone) backendErrors.phone = pick(result.errors.phone);
        if (result.errors.email) backendErrors.email = pick(result.errors.email);
        if (result.errors.project_location) backendErrors.city = pick(result.errors.project_location);
        if (result.errors.project_type) backendErrors.projectType = pick(result.errors.project_type);
        if (Object.keys(backendErrors).length === 0) {
          backendErrors.general = result?.message || "Please check your details and try again.";
        }
        setErrors(backendErrors);
      } else {
        setErrors({
          general:
            result?.message ||
            "Unable to submit your request right now. Please try again or contact enquiries@designtemptation.com.",
        });
      }
    } catch {
      setErrors({
        general: "Connection error. Please check your internet and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_STATE);
    setErrors({});
    setIsSuccess(false);
    setIsEmailDelayed(false);
  };

  return (
    <div className="relative overflow-hidden w-full rounded-2xl bg-[#12100E]/58 backdrop-blur-xl backdrop-saturate-150 border border-white/20 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)] text-[#FAF8F5]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.06] to-transparent"
      />
      {isSuccess ? (
        <div className="relative z-10 py-5 text-center space-y-4 animate-[fadeIn_0.3s_ease-out]">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#C5A880] text-[#171615] flex items-center justify-center shadow-[0_4px_16px_rgba(197,168,128,0.3)]">
            <CheckCircle2 className="w-6 h-6 stroke-[1.75]" />
          </div>
          <div className="space-y-1.5">
            <p className="text-[10px] font-sans tracking-[0.24em] uppercase text-[#C5A880] font-semibold">
              Consultation Requested
            </p>
            <h3 className="font-serif text-2xl font-light text-[#FAF8F5]">
              Thank You for Reaching Out
            </h3>
            <p className="text-xs sm:text-[13px] text-[#DFD9CF]/90 font-light leading-relaxed">
              Your consultation request has been received. Our design team will contact you shortly to discuss your space.
            </p>
            {isEmailDelayed && (
              <p className="text-[11px] text-[#C5A880]/90 pt-1">
                Your request is saved in our studio dashboard; email notification is currently delayed.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-white/25 hover:border-[#C5A880] text-[11px] uppercase tracking-[0.16em] text-[#FAF8F5] hover:text-[#C5A880] transition-colors cursor-pointer"
          >
            Submit Another Request
          </button>
        </div>
      ) : (
        <div className="relative z-10 space-y-3.5">
          <div className="space-y-1 border-b border-white/15 pb-3">
            <p className="text-[10px] font-sans tracking-[0.24em] uppercase text-[#C5A880] font-semibold">
              Private Consultation
            </p>
            <h2 className="font-serif text-[22px] sm:text-2xl font-light text-[#FAF8F5] leading-snug">
              Begin Your Design Journey
            </h2>
          </div>

          {errors.general && (
            <div
              role="alert"
              className="p-2.5 rounded-lg bg-[#9A2D1F]/30 border border-[#E8C4BE]/35 text-[#FADBD8] text-xs flex items-start gap-2 backdrop-blur-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errors.general}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
            <div className="hidden" aria-hidden="true" style={{ display: "none" }}>
              <label htmlFor={`${idPrefix}-hp`}>Leave blank</label>
              <input
                id={`${idPrefix}-hp`}
                type="text"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {/* 1. Your Name */}
            <div>
              <label
                htmlFor={`${idPrefix}-fullName`}
                className="block text-[10px] font-sans uppercase tracking-[0.16em] text-[#DFD9CF]/80 font-medium mb-1"
              >
                Your Name *
              </label>
              <input
                id={`${idPrefix}-fullName`}
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                disabled={isSubmitting}
                placeholder="e.g. Ananya Rao"
                className={`w-full h-11 sm:h-10 px-3.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.11] border text-sm sm:text-[13px] text-[#FAF8F5] placeholder-[#DFD9CF]/55 focus:outline-none focus:bg-white/[0.13] focus:border-[#C5A880] transition-colors disabled:opacity-60 ${
                  errors.fullName ? "border-[#E07A6B]" : "border-white/18"
                }`}
              />
              {errors.fullName && (
                <p className="text-[11px] text-[#F5B7B1] mt-0.5">{errors.fullName}</p>
              )}
            </div>

            {/* 2. Mobile Number & 3. Email Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor={`${idPrefix}-phone`}
                  className="block text-[10px] font-sans uppercase tracking-[0.16em] text-[#DFD9CF]/80 font-medium mb-1"
                >
                  Mobile Number *
                </label>
                <input
                  id={`${idPrefix}-phone`}
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="9876543210"
                  className={`w-full h-11 sm:h-10 px-3.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.11] border text-sm sm:text-[13px] text-[#FAF8F5] placeholder-[#DFD9CF]/55 focus:outline-none focus:bg-white/[0.13] focus:border-[#C5A880] transition-colors disabled:opacity-60 ${
                    errors.phone ? "border-[#E07A6B]" : "border-white/18"
                  }`}
                />
                {errors.phone && (
                  <p className="text-[11px] text-[#F5B7B1] mt-0.5">{errors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor={`${idPrefix}-email`}
                  className="block text-[10px] font-sans uppercase tracking-[0.16em] text-[#DFD9CF]/80 font-medium mb-1"
                >
                  Email Address *
                </label>
                <input
                  id={`${idPrefix}-email`}
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="name@example.com"
                  className={`w-full h-11 sm:h-10 px-3.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.11] border text-sm sm:text-[13px] text-[#FAF8F5] placeholder-[#DFD9CF]/55 focus:outline-none focus:bg-white/[0.13] focus:border-[#C5A880] transition-colors disabled:opacity-60 ${
                    errors.email ? "border-[#E07A6B]" : "border-white/18"
                  }`}
                />
                {errors.email && (
                  <p className="text-[11px] text-[#F5B7B1] mt-0.5">{errors.email}</p>
                )}
              </div>
            </div>

            {/* 4. City & 5. Project Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor={`${idPrefix}-city`}
                  className="block text-[10px] font-sans uppercase tracking-[0.16em] text-[#DFD9CF]/80 font-medium mb-1"
                >
                  City *
                </label>
                <input
                  id={`${idPrefix}-city`}
                  name="city"
                  type="text"
                  value={formData.city}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="e.g. Bengaluru"
                  className={`w-full h-11 sm:h-10 px-3.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.11] border text-sm sm:text-[13px] text-[#FAF8F5] placeholder-[#DFD9CF]/55 focus:outline-none focus:bg-white/[0.13] focus:border-[#C5A880] transition-colors disabled:opacity-60 ${
                    errors.city ? "border-[#E07A6B]" : "border-white/18"
                  }`}
                />
                {errors.city && (
                  <p className="text-[11px] text-[#F5B7B1] mt-0.5">{errors.city}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor={`${idPrefix}-projectType`}
                  className="block text-[10px] font-sans uppercase tracking-[0.16em] text-[#DFD9CF]/80 font-medium mb-1"
                >
                  Project Type *
                </label>
                <div className="relative">
                  <select
                    id={`${idPrefix}-projectType`}
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className={`w-full h-11 sm:h-10 px-3.5 pr-8 rounded-lg bg-white/[0.08] hover:bg-white/[0.11] border text-sm sm:text-[13px] focus:outline-none focus:bg-white/[0.13] focus:border-[#C5A880] appearance-none transition-colors disabled:opacity-60 ${
                      formData.projectType ? "text-[#FAF8F5]" : "text-[#DFD9CF]/65"
                    } ${errors.projectType ? "border-[#E07A6B]" : "border-white/18"}`}
                  >
                    <option value="" className="bg-[#171615] text-[#FAF8F5]">
                      Select Project Type
                    </option>
                    {HERO_PROJECT_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-[#171615] text-[#FAF8F5]">
                        {type}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#C5A880]" />
                </div>
                {errors.projectType && (
                  <p className="text-[11px] text-[#F5B7B1] mt-0.5">{errors.projectType}</p>
                )}
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-full bg-[#C5A880] hover:bg-[#D4B58E] active:scale-[0.99] text-[#171615] font-sans text-xs font-semibold tracking-[0.14em] uppercase transition-all duration-300 shadow-[0_4px_20px_rgba(197,168,128,0.28)] flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer group"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>Book a Free Consultation</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
