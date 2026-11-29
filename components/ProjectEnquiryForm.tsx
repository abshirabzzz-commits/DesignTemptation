"use client";

import React, { useState, useSyncExternalStore, ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Upload, X, Loader2, ArrowRight, Lock, ChevronDown } from "lucide-react";

interface FormDataState {
  fullName: string;
  email: string;
  phone: string;
  projectType: string;
  propertyType: string;
  projectLocation: string;
  projectArea: string;
  budgetRange: string;
  requirements: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  projectType?: string;
  propertyType?: string;
  projectLocation?: string;
  requirements?: string;
  general?: string;
}

const PROJECT_TYPES = [
  "Interior Design",
  "Architecture",
  "Turnkey Execution",
  "Other",
];

const PROPERTY_TYPES = [
  "Apartment",
  "Villa",
  "Office",
  "Shop",
  "Other",
];

const BUDGET_RANGES = [
  "Below ₹5 Lakhs",
  "₹5–10 Lakhs",
  "₹10–25 Lakhs",
  "₹25–50 Lakhs",
  "₹50 Lakhs+",
  "Not Decided Yet",
];

const emptySubscribe = () => () => {};

export function ProjectEnquiryForm() {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [formData, setFormData] = useState<FormDataState>({
    fullName: "",
    email: "",
    phone: "",
    projectType: "",
    propertyType: "",
    projectLocation: "",
    projectArea: "",
    budgetRange: "",
    requirements: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isEmailDelayed, setIsEmailDelayed] = useState(false);

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear inline error on change
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined, general: undefined }));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const validExtensions = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
      if (!validExtensions.includes(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
        setErrors((prev) => ({
          ...prev,
          general: "Please select an image in JPG, JPEG, PNG, or WEBP format.",
        }));
        return;
      }
      setSelectedFile(file);
      setErrors((prev) => ({ ...prev, general: undefined }));
    }
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Phone validation (suitable for Indian numbers: 10-15 digits)
    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone / WhatsApp number is required.";
    } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      newErrors.phone = "Please enter a valid 10-digit phone or WhatsApp number.";
    }

    if (!formData.projectType) {
      newErrors.projectType = "Please select a project type.";
    }

    if (!formData.propertyType) {
      newErrors.propertyType = "Please select a property type.";
    }

    if (!formData.projectLocation.trim()) {
      newErrors.projectLocation = "Project location is required.";
    }

    if (!formData.requirements.trim()) {
      newErrors.requirements = "Please describe your project requirements.";
    } else if (formData.requirements.trim().length < 10) {
      newErrors.requirements = "Please provide at least 10 characters describing your project.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const data = new FormData();
      data.append("full_name", formData.fullName.trim());
      data.append("email", formData.email.trim());
      data.append("phone", formData.phone.trim());
      data.append("project_type", formData.projectType);
      data.append("property_type", formData.propertyType);
      data.append("project_location", formData.projectLocation.trim());
      if (formData.projectArea) {
        data.append("project_area", formData.projectArea.trim());
      }
      if (formData.budgetRange) {
        data.append("budget_range", formData.budgetRange);
      }
      data.append("requirements", formData.requirements.trim());
      data.append("source", "contact_page");

      if (selectedFile) {
        data.append("reference_images", selectedFile);
      }
      if (honeypot) {
        data.append("_hp_website", honeypot);
      }

      const res = await fetch("/api/enquiries", {
        method: "POST",
        body: data,
      });

      const result = await res.json().catch(() => null);

      if (res.ok && result?.success) {
        setIsEmailDelayed(result?.emailSent === false || result?.deliveryAlert === "EMAIL_DELAYED");
        setIsSuccess(true);
      } else if (res.status === 400 && result?.errors) {
        // Map backend field errors to inline errors
        const backendErrors: FormErrors = {};
        if (result.errors.full_name) {
          backendErrors.fullName = Array.isArray(result.errors.full_name)
            ? result.errors.full_name[0]
            : result.errors.full_name;
        }
        if (result.errors.email) {
          backendErrors.email = Array.isArray(result.errors.email)
            ? result.errors.email[0]
            : result.errors.email;
        }
        if (result.errors.phone) {
          backendErrors.phone = Array.isArray(result.errors.phone)
            ? result.errors.phone[0]
            : result.errors.phone;
        }
        if (result.errors.project_type) {
          backendErrors.projectType = Array.isArray(result.errors.project_type)
            ? result.errors.project_type[0]
            : result.errors.project_type;
        }
        if (result.errors.property_type) {
          backendErrors.propertyType = Array.isArray(result.errors.property_type)
            ? result.errors.property_type[0]
            : result.errors.property_type;
        }
        if (result.errors.project_location) {
          backendErrors.projectLocation = Array.isArray(result.errors.project_location)
            ? result.errors.project_location[0]
            : result.errors.project_location;
        }
        if (result.errors.requirements) {
          backendErrors.requirements = Array.isArray(result.errors.requirements)
            ? result.errors.requirements[0]
            : result.errors.requirements;
        }
        if (result.errors.reference_images) {
          backendErrors.general = Array.isArray(result.errors.reference_images)
            ? result.errors.reference_images[0]
            : result.errors.reference_images;
        }

        if (Object.keys(backendErrors).length === 0) {
          backendErrors.general = "Something went wrong. Please try again.";
        }
        setErrors(backendErrors);
      } else {
        setErrors({
          general:
            result?.message ||
            "Unable to deliver enquiry. Please contact our studio directly at enquiries@designtemptation.com.",
        });
      }
    } catch {
      setErrors({
        general:
          "Unable to connect to the enquiry service. Please contact our studio directly at enquiries@designtemptation.com.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      projectType: "",
      propertyType: "",
      projectLocation: "",
      projectArea: "",
      budgetRange: "",
      requirements: "",
    });
    setSelectedFile(null);
    setErrors({});
    setIsSuccess(false);
    setIsEmailDelayed(false);
  };

  // SSR SKELETON (Prevents extension-induced hydration mismatch on input fields)
  if (!isMounted) {
    return (
      <div
        className="rounded-2xl bg-[#16120E]/68 backdrop-blur-xl border border-[#D4B58E]/35 p-6 sm:p-8 lg:p-9 space-y-6 animate-pulse shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
        suppressHydrationWarning
      >
        <div className="space-y-2 border-b border-white/10 pb-5">
          <div className="h-2.5 w-28 bg-white/15 rounded" />
          <div className="h-8 w-44 bg-white/15 rounded" />
          <div className="h-3.5 w-72 bg-white/10 rounded" />
        </div>
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-11 bg-white/[0.06] border border-white/10 rounded-lg" />
            <div className="h-11 bg-white/[0.06] border border-white/10 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-11 bg-white/[0.06] border border-white/10 rounded-lg" />
            <div className="h-11 bg-white/[0.06] border border-white/10 rounded-lg" />
          </div>
          <div className="h-24 bg-white/[0.06] border border-white/10 rounded-lg" />
          <div className="h-12 w-full bg-[#D4B58E]/40 rounded-full" />
        </div>
      </div>
    );
  }

  // SUCCESS STATE
  if (isSuccess) {
    return (
      <div className="rounded-2xl bg-[#16120E]/72 backdrop-blur-xl border border-[#D4B58E]/35 p-8 sm:p-10 space-y-6 text-[#FAF8F5] shadow-[0_24px_60px_rgba(0,0,0,0.55)] animate-in fade-in duration-300">
        <div className="w-12 h-12 rounded-full bg-[#D4B58E] text-[#171615] flex items-center justify-center shadow-[0_4px_18px_rgba(212,181,142,0.3)]">
          <CheckCircle2 className="w-6 h-6 stroke-[1.75]" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-sans tracking-[0.22em] uppercase text-[#D4B58E] font-medium">
            Enquiry Received
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#FAF8F5] font-light">
            Thank you for contacting DESIGN TEMPTATION.
          </h2>
        </div>

        <div className="text-sm sm:text-base text-[#DFD9CF]/85 font-light leading-relaxed space-y-3 border-t border-white/10 pt-5">
          <p>
            Your project enquiry has been received. Our team will review your requirements and get back to you.
          </p>
          {isEmailDelayed && (
            <p className="text-xs text-[#D4B58E] bg-white/[0.06] border border-[#D4B58E]/30 rounded-lg px-3 py-2">
              Note: Your request was saved in our studio system, though email notification is currently delayed.
            </p>
          )}
          <p className="text-xs text-[#9E9388]">
            A design director will review your architectural parameters and connect via phone or
            email within 1–2 business days.
          </p>
        </div>

        <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3 items-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D4B58E] text-[#171615] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E0C49E] transition-colors"
          >
            <span>BACK TO HOME</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#D4B58E]/50 text-[#FAF8F5] text-xs font-medium uppercase tracking-[0.14em] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <span>Submit Another Enquiry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-[#16120E]/68 backdrop-blur-xl backdrop-saturate-150 border border-[#D4B58E]/35 p-6 sm:p-8 space-y-5 text-[#FAF8F5] shadow-[0_24px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.1)]"
      suppressHydrationWarning
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.05] to-transparent"
      />

      {/* Form Header */}
      <div className="relative z-10 space-y-1.5 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3 text-[10.5px] tracking-[0.26em] uppercase text-[#D4B58E] font-medium">
          <span>SEND US A MESSAGE</span>
          <span className="w-12 h-[1px] bg-gradient-to-r from-[#D4B58E]/50 to-transparent" aria-hidden="true" />
        </div>
        <h2 className="font-serif text-3xl sm:text-[34px] text-[#FAF8F5] font-light leading-tight">
          Enquiry Form
        </h2>
        <p className="text-xs sm:text-sm text-[#DFD9CF]/80 font-light leading-relaxed">
          Tell us about your project, and we&apos;ll get back to you soon.
        </p>
      </div>

      {/* General Error Banner */}
      {errors.general && (
        <div className="relative z-10 p-3.5 rounded-lg bg-[#9A2D1F]/30 border border-[#E8C4BE]/35 text-[#FADBD8] text-xs flex items-start gap-3">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">{errors.general}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="relative z-10 space-y-4" suppressHydrationWarning>
        {/* Anti-spam honeypot trap field (hidden from genuine users) */}
        <div className="hidden" aria-hidden="true" style={{ display: "none" }}>
          <label htmlFor="_hp_website">Leave this blank</label>
          <input
            type="text"
            id="_hp_website"
            name="_hp_website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {/* ROW 1: Full Name & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 1. Full Name */}
          <div className="min-w-0 space-y-1.5" suppressHydrationWarning>
            <label
              htmlFor="fullName"
              className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
            >
              Your Name <span className="text-[#D4B58E]">*</span>
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              placeholder="Enter your name"
              className={`w-full h-11 px-3.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] border text-base sm:text-sm text-[#FAF8F5] placeholder-[#DFD9CF]/45 transition-colors focus:bg-white/[0.11] focus:outline-none focus:border-[#D4B58E] ${
                errors.fullName ? "border-[#E07A6B]" : "border-white/15"
              }`}
            />
            {errors.fullName && (
              <p className="text-xs sm:text-[11px] text-[#F5B7B1] tracking-wide mt-1">{errors.fullName}</p>
            )}
          </div>

          {/* 2. Email */}
          <div className="min-w-0 space-y-1.5" suppressHydrationWarning>
            <label
              htmlFor="email"
              className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
            >
              Your Email <span className="text-[#D4B58E]">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter your email"
              className={`w-full h-11 px-3.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] border text-base sm:text-sm text-[#FAF8F5] placeholder-[#DFD9CF]/45 transition-colors focus:bg-white/[0.11] focus:outline-none focus:border-[#D4B58E] ${
                errors.email ? "border-[#E07A6B]" : "border-white/15"
              }`}
            />
            {errors.email && (
              <p className="text-xs sm:text-[11px] text-[#F5B7B1] tracking-wide mt-1">{errors.email}</p>
            )}
          </div>
        </div>

        {/* ROW 2: Phone & Project Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 3. Phone / WhatsApp */}
          <div className="min-w-0 space-y-1.5" suppressHydrationWarning>
            <label
              htmlFor="phone"
              className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
            >
              Phone Number <span className="text-[#D4B58E]">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="9876543210"
              className={`w-full h-11 px-3.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] border text-base sm:text-sm text-[#FAF8F5] placeholder-[#DFD9CF]/45 transition-colors focus:bg-white/[0.11] focus:outline-none focus:border-[#D4B58E] ${
                errors.phone ? "border-[#E07A6B]" : "border-white/15"
              }`}
            />
            {errors.phone && (
              <p className="text-xs sm:text-[11px] text-[#F5B7B1] tracking-wide mt-1">{errors.phone}</p>
            )}
          </div>

          {/* 6. Project Location */}
          <div className="min-w-0 space-y-1.5" suppressHydrationWarning>
            <label
              htmlFor="projectLocation"
              className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
            >
              Project Location <span className="text-[#D4B58E]">*</span>
            </label>
            <input
              type="text"
              id="projectLocation"
              name="projectLocation"
              value={formData.projectLocation}
              onChange={handleInputChange}
              placeholder="e.g. Koramangala, Bengaluru"
              className={`w-full h-11 px-3.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] border text-base sm:text-sm text-[#FAF8F5] placeholder-[#DFD9CF]/45 transition-colors focus:bg-white/[0.11] focus:outline-none focus:border-[#D4B58E] ${
                errors.projectLocation ? "border-[#E07A6B]" : "border-white/15"
              }`}
            />
            {errors.projectLocation && (
              <p className="text-xs sm:text-[11px] text-[#F5B7B1] tracking-wide mt-1">
                {errors.projectLocation}
              </p>
            )}
          </div>
        </div>

        {/* ROW 3: Project Type & Property Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 4. Project Type */}
          <div className="min-w-0 space-y-1.5" suppressHydrationWarning>
            <label
              htmlFor="projectType"
              className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
            >
              Project Type <span className="text-[#D4B58E]">*</span>
            </label>
            <div className="relative">
              <select
                id="projectType"
                name="projectType"
                value={formData.projectType}
                onChange={handleInputChange}
                className={`w-full h-11 px-3.5 pr-9 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] border text-base sm:text-sm transition-colors focus:bg-white/[0.11] focus:outline-none focus:border-[#D4B58E] appearance-none ${
                  formData.projectType ? "text-[#FAF8F5]" : "text-[#DFD9CF]/55"
                } ${errors.projectType ? "border-[#E07A6B]" : "border-white/15"}`}
              >
                <option value="" className="bg-[#171615] text-[#FAF8F5]">
                  Select project type
                </option>
                {PROJECT_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[#171615] text-[#FAF8F5]">
                    {type}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4B58E]" />
            </div>
            {errors.projectType && (
              <p className="text-xs sm:text-[11px] text-[#F5B7B1] tracking-wide mt-1">{errors.projectType}</p>
            )}
          </div>

          {/* 5. Property Type */}
          <div className="min-w-0 space-y-1.5" suppressHydrationWarning>
            <label
              htmlFor="propertyType"
              className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
            >
              Property Type <span className="text-[#D4B58E]">*</span>
            </label>
            <div className="relative">
              <select
                id="propertyType"
                name="propertyType"
                value={formData.propertyType}
                onChange={handleInputChange}
                className={`w-full h-11 px-3.5 pr-9 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] border text-base sm:text-sm transition-colors focus:bg-white/[0.11] focus:outline-none focus:border-[#D4B58E] appearance-none ${
                  formData.propertyType ? "text-[#FAF8F5]" : "text-[#DFD9CF]/55"
                } ${errors.propertyType ? "border-[#E07A6B]" : "border-white/15"}`}
              >
                <option value="" className="bg-[#171615] text-[#FAF8F5]">
                  Select property type
                </option>
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[#171615] text-[#FAF8F5]">
                    {type}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4B58E]" />
            </div>
            {errors.propertyType && (
              <p className="text-xs sm:text-[11px] text-[#F5B7B1] tracking-wide mt-1">
                {errors.propertyType}
              </p>
            )}
          </div>
        </div>

        {/* ROW 4: Approximate Area & Budget Range */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 7. Approximate Project Area */}
          <div className="min-w-0 space-y-1.5" suppressHydrationWarning>
            <label
              htmlFor="projectArea"
              className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
            >
              Approx. Area (sq.ft) <span className="text-[#9E9388] font-normal">(Optional)</span>
            </label>
            <input
              type="number"
              id="projectArea"
              name="projectArea"
              value={formData.projectArea}
              onChange={handleInputChange}
              min="100"
              step="50"
              placeholder="e.g. 2400"
              className="w-full h-11 px-3.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] border border-white/15 text-base sm:text-sm text-[#FAF8F5] placeholder-[#DFD9CF]/45 transition-colors focus:bg-white/[0.11] focus:outline-none focus:border-[#D4B58E]"
            />
          </div>

          {/* 8. Budget Range */}
          <div className="min-w-0 space-y-1.5" suppressHydrationWarning>
            <label
              htmlFor="budgetRange"
              className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
            >
              Budget Range <span className="text-[#9E9388] font-normal">(Optional)</span>
            </label>
            <div className="relative">
              <select
                id="budgetRange"
                name="budgetRange"
                value={formData.budgetRange}
                onChange={handleInputChange}
                className={`w-full h-11 px-3.5 pr-9 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] border border-white/15 text-base sm:text-sm transition-colors focus:bg-white/[0.11] focus:outline-none focus:border-[#D4B58E] appearance-none ${
                  formData.budgetRange ? "text-[#FAF8F5]" : "text-[#DFD9CF]/55"
                }`}
              >
                <option value="" className="bg-[#171615] text-[#FAF8F5]">
                  Select anticipated investment
                </option>
                {BUDGET_RANGES.map((range) => (
                  <option key={range} value={range} className="bg-[#171615] text-[#FAF8F5]">
                    {range}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4B58E]" />
            </div>
          </div>
        </div>

        {/* 9. Project Requirements */}
        <div className="space-y-1.5" suppressHydrationWarning>
          <label
            htmlFor="requirements"
            className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
          >
            Project Requirements <span className="text-[#D4B58E]">*</span>
          </label>
          <textarea
            id="requirements"
            name="requirements"
            rows={3}
            value={formData.requirements}
            onChange={handleInputChange}
            placeholder="Tell us about your project..."
            className={`w-full p-3.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] border text-base sm:text-sm text-[#FAF8F5] placeholder-[#DFD9CF]/45 transition-colors focus:bg-white/[0.11] focus:outline-none focus:border-[#D4B58E] resize-y ${
              errors.requirements ? "border-[#E07A6B]" : "border-white/15"
            }`}
          />
          {errors.requirements && (
            <p className="text-xs sm:text-[11px] text-[#F5B7B1] tracking-wide mt-1">{errors.requirements}</p>
          )}
        </div>

        {/* 10. Reference Images (Optional) */}
        <div className="space-y-2" suppressHydrationWarning>
          <label
            htmlFor="referenceImages"
            className="block text-[11px] font-sans uppercase tracking-[0.14em] text-[#DFD9CF]/90 font-medium"
          >
            Reference Images <span className="text-[#9E9388] font-normal">(Optional)</span>
          </label>

          {!selectedFile ? (
            <div className="relative rounded-lg border border-dashed border-white/20 p-4 sm:p-5 text-center bg-white/[0.04] hover:bg-white/[0.07] transition-colors cursor-pointer group">
              <input
                type="file"
                id="referenceImages"
                name="referenceImages"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center gap-1 pointer-events-none">
                <Upload className="w-4 h-4 text-[#D4B58E] transition-colors stroke-[1.6]" />
                <p className="text-xs text-[#FAF8F5]/90 font-medium">
                  Upload architectural drawings, floor plans, or moodboard images
                </p>
                <p className="text-[11px] text-[#9E9388]">
                  JPG, JPEG, PNG, WEBP (Max 15MB)
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between p-3.5 rounded-lg bg-white/[0.06] border border-white/15">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-8 h-8 rounded bg-[#D4B58E]/20 flex items-center justify-center flex-shrink-0 text-[10px] uppercase font-bold text-[#D4B58E]">
                  IMG
                </div>
                <div className="truncate">
                  <p className="text-xs font-medium text-[#FAF8F5] truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-[10px] text-[#9E9388]">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={removeSelectedFile}
                className="p-1.5 text-[#9E9388] hover:text-[#F5B7B1] transition-colors cursor-pointer"
                title="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Submit Button & Privacy Reassurance */}
        <div className="pt-2 space-y-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 min-h-[48px] px-8 rounded-full bg-gradient-to-r from-[#C5A880] via-[#D8BC94] to-[#C5A880] hover:brightness-105 active:scale-[0.99] text-[#171615] font-sans text-xs font-semibold tracking-[0.14em] uppercase transition-all duration-300 shadow-[0_6px_24px_rgba(212,181,142,0.28)] flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer group"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>SUBMITTING...</span>
              </>
            ) : (
              <>
                <span>Send Message</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11.5px] text-[#9E9388] font-light">
            <Lock className="w-3 h-3 text-[#D4B58E]" aria-hidden="true" />
            <span>Your information is safe with us</span>
          </p>
        </div>
      </form>
    </div>
  );
}
