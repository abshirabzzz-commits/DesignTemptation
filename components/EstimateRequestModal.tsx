"use client";

import React, { useState, useEffect, ChangeEvent, FormEvent } from "react";
import {
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Download,
  Check,
} from "lucide-react";
import { generateEstimateGuidePdf, EstimatePdfPayload } from "@/lib/estimate-pdf";

interface EstimateRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface EstimateFormState {
  fullName: string;
  phone: string;
  email: string;
  projectLocation: string;
  projectType: string;
  otherProjectType: string;
  propertyType: string;
  otherPropertyType: string;
  projectArea: string;
  budgetRange: string;
  servicesRequired: string[];
  otherService: string;
  requirements: string;
}

interface EstimateFormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  projectLocation?: string;
  projectType?: string;
  otherProjectType?: string;
  otherPropertyType?: string;
  projectArea?: string;
  otherService?: string;
  general?: string;
}

const PROJECT_TYPES = [
  "Residential Interior",
  "Commercial Interior",
  "Architecture",
  "Turnkey Execution",
  "Complete Home Design",
  "Other",
] as const;

const PROPERTY_TYPES = [
  "Apartment",
  "Independent House / Villa",
  "Office",
  "Commercial Space",
  "Other",
] as const;

const BUDGET_RANGES = [
  "Below ₹5 Lakhs",
  "₹5–10 Lakhs",
  "₹10–25 Lakhs",
  "₹25–50 Lakhs",
  "₹50 Lakhs+",
  "Not Decided Yet",
] as const;

const SERVICE_OPTIONS = [
  "Interior Design",
  "Architecture",
  "Space Planning",
  "3D Visualization",
  "Turnkey Execution",
  "Other",
] as const;

const INITIAL_FORM_STATE: EstimateFormState = {
  fullName: "",
  phone: "",
  email: "",
  projectLocation: "",
  projectType: "",
  otherProjectType: "",
  propertyType: "",
  otherPropertyType: "",
  projectArea: "",
  budgetRange: "",
  servicesRequired: [],
  otherService: "",
  requirements: "",
};

/**
 * Validates Indian mobile numbers:
 * 10 digits starting with 6-9, optionally prefixed with +91, 91, or 0.
 */
function isValidIndianMobile(rawPhone: string): boolean {
  let digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  } else if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  return /^[6-9]\d{9}$/.test(digits);
}

export function EstimateRequestModal({ isOpen, onClose }: EstimateRequestModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState<EstimateFormState>(INITIAL_FORM_STATE);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<EstimateFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isEmailDelayed, setIsEmailDelayed] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<EstimatePdfPayload | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  const handleClose = () => {
    if (isSubmitting) return;
    if (isSuccess) {
      setStep(1);
      setFormData(INITIAL_FORM_STATE);
      setHoneypot("");
      setErrors({});
      setIsSuccess(false);
      setIsEmailDelayed(false);
      setSubmittedPayload(null);
      setPdfError(null);
    }
    onClose();
  };

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof EstimateFormErrors] || errors.general) {
      setErrors((prev) => ({ ...prev, [name]: undefined, general: undefined }));
    }
  };

  const handleToggleService = (service: string) => {
    setFormData((prev) => {
      const exists = prev.servicesRequired.includes(service);
      const nextServices = exists
        ? prev.servicesRequired.filter((s) => s !== service)
        : [...prev.servicesRequired, service];
      return {
        ...prev,
        servicesRequired: nextServices,
        otherService: service === "Other" && exists ? "" : prev.otherService,
      };
    });
    if (errors.otherService || errors.general) {
      setErrors((prev) => ({ ...prev, otherService: undefined, general: undefined }));
    }
  };

  const validateStep1 = (): boolean => {
    const newErrors: EstimateFormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Mobile number is required.";
    } else if (!isValidIndianMobile(formData.phone)) {
      newErrors.phone = "Please enter a valid 10-digit Indian mobile number (starting with 6–9).";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.projectLocation.trim()) {
      newErrors.projectLocation = "City / project location is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: EstimateFormErrors = {};

    if (!formData.projectType) {
      newErrors.projectType = "Please select a project type.";
    } else if (formData.projectType === "Other" && !formData.otherProjectType.trim()) {
      newErrors.otherProjectType = "Please describe your project type.";
    }

    if (formData.propertyType === "Other" && !formData.otherPropertyType.trim()) {
      newErrors.otherPropertyType = "Please describe your property type.";
    }

    if (formData.projectArea.trim()) {
      const parsedArea = Number(formData.projectArea.trim());
      if (isNaN(parsedArea) || parsedArea <= 0) {
        newErrors.projectArea = "Please enter a valid positive area in sq.ft.";
      }
    }

    if (formData.servicesRequired.includes("Other") && !formData.otherService.trim()) {
      newErrors.otherService = "Please describe the other service you require.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const buildComposedRequirements = (): string => {
    const parts: string[] = [];
    if (formData.projectType === "Other" && formData.otherProjectType.trim()) {
      parts.push(`Project Type (Other): ${formData.otherProjectType.trim()}`);
    }
    if (formData.propertyType === "Other" && formData.otherPropertyType.trim()) {
      parts.push(`Property Type (Other): ${formData.otherPropertyType.trim()}`);
    }
    if (formData.servicesRequired.length > 0) {
      const servicesText = formData.servicesRequired
        .map((s) => (s === "Other" && formData.otherService.trim() ? `Other (${formData.otherService.trim()})` : s))
        .join(", ");
      parts.push(`Services Required: ${servicesText}`);
    }
    if (formData.requirements.trim()) {
      parts.push(formData.requirements.trim());
    }
    return parts.join("\n");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep2()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const servicesDisplay = formData.servicesRequired
        .map((s) => (s === "Other" && formData.otherService.trim() ? `Other (${formData.otherService.trim()})` : s))
        .join(", ");

      const composedRequirements = buildComposedRequirements();

      const payload: Record<string, string> = {
        full_name: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        project_location: formData.projectLocation.trim(),
        project_type: formData.projectType,
        source: "estimate_request",
      };

      if (formData.propertyType) {
        payload.property_type = formData.propertyType;
      }
      if (formData.projectArea.trim()) {
        payload.project_area = formData.projectArea.trim();
      }
      if (formData.budgetRange) {
        payload.budget_range = formData.budgetRange;
      }
      if (servicesDisplay) {
        payload.services_required = servicesDisplay;
      }
      if (composedRequirements) {
        payload.requirements = composedRequirements;
      }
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
        const pdfPayload: EstimatePdfPayload = {
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          projectLocation: formData.projectLocation.trim(),
          projectType: formData.projectType,
          otherProjectType: formData.otherProjectType.trim() || undefined,
          propertyType: formData.propertyType || undefined,
          otherPropertyType: formData.otherPropertyType.trim() || undefined,
          projectArea: formData.projectArea.trim() || undefined,
          budgetRange: formData.budgetRange || undefined,
          servicesRequired:
            formData.servicesRequired.length > 0 ? formData.servicesRequired : undefined,
          otherService: formData.otherService.trim() || undefined,
          requirements: formData.requirements.trim() || undefined,
        };

        setSubmittedPayload(pdfPayload);
        setIsEmailDelayed(result?.emailSent === false || result?.deliveryAlert === "EMAIL_DELAYED");

        try {
          await generateEstimateGuidePdf(pdfPayload);
          setPdfError(null);
        } catch {
          setPdfError(
            "Your request was saved, but automatic Design Guide download could not start. Click 'Download Again' below."
          );
        }
        setIsSuccess(true);
      } else if (res.status === 400 && result?.errors) {
        const backendErrors: EstimateFormErrors = {};
        const pick = (val: unknown) =>
          Array.isArray(val) ? val[0] : typeof val === "string" ? val : undefined;

        if (result.errors.full_name) backendErrors.fullName = pick(result.errors.full_name);
        if (result.errors.phone) backendErrors.phone = pick(result.errors.phone);
        if (result.errors.email) backendErrors.email = pick(result.errors.email);
        if (result.errors.project_location)
          backendErrors.projectLocation = pick(result.errors.project_location);
        if (result.errors.project_type) backendErrors.projectType = pick(result.errors.project_type);
        if (result.errors.project_area) backendErrors.projectArea = pick(result.errors.project_area);

        if (Object.keys(backendErrors).length === 0) {
          backendErrors.general = result?.message || "Please check your details and try again.";
        }
        setErrors(backendErrors);
        if (
          backendErrors.fullName ||
          backendErrors.phone ||
          backendErrors.email ||
          backendErrors.projectLocation
        ) {
          setStep(1);
        }
      } else {
        setErrors({
          general:
            result?.message ||
            "Unable to save your request right now. Please try again or contact enquiries@designtemptation.com.",
        });
      }
    } catch {
      setErrors({
        general: "Unable to connect to our server. Please check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadAgain = async () => {
    if (!submittedPayload || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    setPdfError(null);
    try {
      await generateEstimateGuidePdf(submittedPayload);
    } catch {
      setPdfError("Unable to generate the PDF right now. Please try again.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-[#0D0D0C]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="estimate-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[94vh] overflow-y-auto bg-[#FAF8F5] text-[#171615] border border-[#DFD9CF] shadow-2xl p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          disabled={isSubmitting}
          aria-label="Close popup"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 text-[#8C877E] hover:text-[#171615] transition-colors disabled:opacity-40 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          /* SUCCESS SCREEN */
          <div className="py-6 sm:py-8 text-center space-y-5 animate-[fadeIn_0.3s_ease-out]">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#171615] text-[#C5A880] flex items-center justify-center shadow-sm">
              <CheckCircle2 className="w-7 h-7 stroke-[1.5]" />
            </div>

            <div className="space-y-2.5 max-w-md mx-auto">
              <p className="text-[11px] font-sans tracking-[0.24em] uppercase text-[#8C877E] font-semibold">
                Design Guide Request Confirmed
              </p>
              <h3
                id="estimate-modal-title"
                className="font-serif text-2xl sm:text-3xl text-[#171615] font-light tracking-tight"
              >
                Your Design Guide Is Ready!
              </h3>
              <p className="text-sm sm:text-[15px] text-[#5A5752] font-light leading-relaxed">
                Thank you for sharing your project with Design Temptation. Your personalized interior
                design guide has been generated. Our team will review your requirements and contact you
                soon.
              </p>
              {isEmailDelayed && (
                <p className="text-xs text-[#8C877E] bg-[#F4F1EA] border border-[#ECE7DF] px-3 py-2">
                  Your request is saved in our studio dashboard, though email notification is currently delayed.
                </p>
              )}
              {pdfError && (
                <p className="text-xs text-[#9A2D1F] bg-[#FBF2F0] border border-[#E8C4BE] px-3 py-2">
                  {pdfError}
                </p>
              )}
            </div>

            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
              {submittedPayload && (
                <button
                  type="button"
                  onClick={handleDownloadAgain}
                  disabled={isDownloadingPdf}
                  className="btn-secondary w-full sm:w-auto !px-6 group disabled:opacity-60"
                >
                  {isDownloadingPdf ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Preparing PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Again</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="btn-primary w-full sm:w-auto group !px-8"
              >
                <span>Back to Home</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        ) : (
          /* TWO-STEP SMART CONSULTATION FORM */
          <div className="space-y-5 sm:space-y-6">
            {/* Header & Progress Indicator */}
            <div className="space-y-3 border-b border-[#ECE7DF] pb-4 pr-8">
              <div className="space-y-1">
                <p className="text-[11px] font-sans tracking-[0.24em] uppercase text-[#8C7452] font-semibold">
                  Personalized Interior Design Guide
                </p>
                <h3
                  id="estimate-modal-title"
                  className="font-serif text-2xl sm:text-3xl text-[#171615] font-light tracking-tight"
                >
                  Design Guide Request
                </h3>
              </div>

              {/* 01 Personal Details -> 02 Project Details */}
              <div className="flex items-center gap-2 sm:gap-3 pt-1" aria-label="Form progress">
                <div
                  className={`flex items-center gap-2 text-[11px] sm:text-xs font-sans uppercase tracking-[0.12em] ${
                    step === 1 ? "text-[#171615] font-semibold" : "text-[#8C7452] font-medium"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono border ${
                      step === 1
                        ? "bg-[#171615] text-[#FAF8F5] border-[#171615]"
                        : "bg-[#C5A880]/20 text-[#171615] border-[#C5A880]"
                    }`}
                  >
                    {step > 1 ? <Check className="w-3 h-3" /> : "01"}
                  </span>
                  <span>Personal Details</span>
                </div>

                <div className="flex-1 h-[1px] bg-[#DFD9CF] relative overflow-hidden">
                  <div
                    className={`absolute inset-y-0 left-0 bg-[#171615] transition-all duration-300 ${
                      step === 2 ? "w-full" : "w-0"
                    }`}
                  />
                </div>

                <div
                  className={`flex items-center gap-2 text-[11px] sm:text-xs font-sans uppercase tracking-[0.12em] ${
                    step === 2 ? "text-[#171615] font-semibold" : "text-[#8C877E] font-medium"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono border ${
                      step === 2
                        ? "bg-[#171615] text-[#FAF8F5] border-[#171615]"
                        : "bg-white text-[#8C877E] border-[#DFD9CF]"
                    }`}
                  >
                    02
                  </span>
                  <span>Project Details</span>
                </div>
              </div>
            </div>

            {errors.general && (
              <div
                role="alert"
                className="p-3.5 bg-[#FBF2F0] border border-[#E8C4BE] text-[#9A2D1F] text-xs flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{errors.general}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true" style={{ display: "none" }}>
                <label htmlFor="est_hp_website">Leave this blank</label>
                <input
                  type="text"
                  id="est_hp_website"
                  name="_hp_website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {step === 1 ? (
                /* =========================================================
                   STEP 01 — PERSONAL DETAILS
                   ========================================================= */
                <div className="space-y-4 animate-[fadeIn_0.25s_ease-out]">
                  <div className="space-y-1">
                    <label
                      htmlFor="estimate-fullName"
                      className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                    >
                      Full Name <span className="text-[#9A2D1F]">*</span>
                    </label>
                    <input
                      type="text"
                      id="estimate-fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="e.g. Rahul Verma"
                      className={`w-full px-3.5 py-2.5 bg-white border text-sm text-[#171615] placeholder-[#A39E95] transition-colors focus:outline-none focus:border-[#171615] ${
                        errors.fullName ? "border-[#9A2D1F]" : "border-[#ECE7DF]"
                      }`}
                    />
                    {errors.fullName && (
                      <p className="text-xs text-[#9A2D1F]">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label
                        htmlFor="estimate-phone"
                        className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                      >
                        Mobile Number <span className="text-[#9A2D1F]">*</span>
                      </label>
                      <input
                        type="tel"
                        id="estimate-phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="9876543210"
                        className={`w-full px-3.5 py-2.5 bg-white border text-sm text-[#171615] placeholder-[#A39E95] transition-colors focus:outline-none focus:border-[#171615] ${
                          errors.phone ? "border-[#9A2D1F]" : "border-[#ECE7DF]"
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-xs text-[#9A2D1F]">{errors.phone}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="estimate-email"
                        className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                      >
                        Email Address <span className="text-[#9A2D1F]">*</span>
                      </label>
                      <input
                        type="email"
                        id="estimate-email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="e.g. rahul@example.com"
                        className={`w-full px-3.5 py-2.5 bg-white border text-sm text-[#171615] placeholder-[#A39E95] transition-colors focus:outline-none focus:border-[#171615] ${
                          errors.email ? "border-[#9A2D1F]" : "border-[#ECE7DF]"
                        }`}
                      />
                      {errors.email && (
                        <p className="text-xs text-[#9A2D1F]">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="estimate-projectLocation"
                      className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                    >
                      City / Project Location <span className="text-[#9A2D1F]">*</span>
                    </label>
                    <input
                      type="text"
                      id="estimate-projectLocation"
                      name="projectLocation"
                      value={formData.projectLocation}
                      onChange={handleInputChange}
                      placeholder="e.g. Indiranagar, Bengaluru"
                      className={`w-full px-3.5 py-2.5 bg-white border text-sm text-[#171615] placeholder-[#A39E95] transition-colors focus:outline-none focus:border-[#171615] ${
                        errors.projectLocation ? "border-[#9A2D1F]" : "border-[#ECE7DF]"
                      }`}
                    />
                    {errors.projectLocation && (
                      <p className="text-xs text-[#9A2D1F]">{errors.projectLocation}</p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleContinue}
                      className="btn-primary w-full justify-center !h-12 group"
                    >
                      <span>Continue to Project Details</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              ) : (
                /* =========================================================
                   STEP 02 — PROJECT DETAILS
                   ========================================================= */
                <div className="space-y-4 animate-[fadeIn_0.25s_ease-out]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* 1. Project Type */}
                    <div className="space-y-1">
                      <label
                        htmlFor="estimate-projectType"
                        className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                      >
                        Project Type <span className="text-[#9A2D1F]">*</span>
                      </label>
                      <div className="relative">
                        <select
                          id="estimate-projectType"
                          name="projectType"
                          value={formData.projectType}
                          onChange={handleInputChange}
                          disabled={isSubmitting}
                          className={`w-full px-3.5 py-2.5 pr-9 bg-white border text-sm text-[#171615] transition-colors focus:outline-none focus:border-[#171615] appearance-none disabled:opacity-60 ${
                            errors.projectType ? "border-[#9A2D1F]" : "border-[#ECE7DF]"
                          }`}
                        >
                          <option value="">Select Project Type</option>
                          {PROJECT_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C877E]" />
                      </div>
                      {errors.projectType && (
                        <p className="text-xs text-[#9A2D1F]">{errors.projectType}</p>
                      )}
                    </div>

                    {/* 2. Property Type */}
                    <div className="space-y-1">
                      <label
                        htmlFor="estimate-propertyType"
                        className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                      >
                        Property Type <span className="text-[#8C877E] font-normal">(Optional)</span>
                      </label>
                      <div className="relative">
                        <select
                          id="estimate-propertyType"
                          name="propertyType"
                          value={formData.propertyType}
                          onChange={handleInputChange}
                          disabled={isSubmitting}
                          className="w-full px-3.5 py-2.5 pr-9 bg-white border border-[#ECE7DF] text-sm text-[#171615] transition-colors focus:outline-none focus:border-[#171615] appearance-none disabled:opacity-60"
                        >
                          <option value="">Select Property Type</option>
                          {PROPERTY_TYPES.map((prop) => (
                            <option key={prop} value={prop}>
                              {prop}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C877E]" />
                      </div>
                    </div>
                  </div>

                  {/* Conditional "Other" Project Type */}
                  {formData.projectType === "Other" && (
                    <div className="space-y-1">
                      <label
                        htmlFor="estimate-otherProjectType"
                        className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                      >
                        Describe Project Type <span className="text-[#9A2D1F]">*</span>
                      </label>
                      <input
                        type="text"
                        id="estimate-otherProjectType"
                        name="otherProjectType"
                        value={formData.otherProjectType}
                        onChange={handleInputChange}
                        disabled={isSubmitting}
                        placeholder="e.g. Boutique Hospitality Lounge"
                        className={`w-full px-3.5 py-2.5 bg-white border text-sm text-[#171615] placeholder-[#A39E95] transition-colors focus:outline-none focus:border-[#171615] ${
                          errors.otherProjectType ? "border-[#9A2D1F]" : "border-[#ECE7DF]"
                        }`}
                      />
                      {errors.otherProjectType && (
                        <p className="text-xs text-[#9A2D1F]">{errors.otherProjectType}</p>
                      )}
                    </div>
                  )}

                  {/* Conditional "Other" Property Type */}
                  {formData.propertyType === "Other" && (
                    <div className="space-y-1">
                      <label
                        htmlFor="estimate-otherPropertyType"
                        className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                      >
                        Describe Property Type <span className="text-[#9A2D1F]">*</span>
                      </label>
                      <input
                        type="text"
                        id="estimate-otherPropertyType"
                        name="otherPropertyType"
                        value={formData.otherPropertyType}
                        onChange={handleInputChange}
                        disabled={isSubmitting}
                        placeholder="e.g. Farmhouse / Heritage Bungalow"
                        className={`w-full px-3.5 py-2.5 bg-white border text-sm text-[#171615] placeholder-[#A39E95] transition-colors focus:outline-none focus:border-[#171615] ${
                          errors.otherPropertyType ? "border-[#9A2D1F]" : "border-[#ECE7DF]"
                        }`}
                      />
                      {errors.otherPropertyType && (
                        <p className="text-xs text-[#9A2D1F]">{errors.otherPropertyType}</p>
                      )}
                    </div>
                  )}

                  {/* 3. Approximate Area & 4. Budget Range */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label
                        htmlFor="estimate-projectArea"
                        className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                      >
                        Approx. Area (sq.ft){" "}
                        <span className="text-[#8C877E] font-normal">(Optional)</span>
                      </label>
                      <input
                        type="number"
                        id="estimate-projectArea"
                        name="projectArea"
                        value={formData.projectArea}
                        onChange={handleInputChange}
                        disabled={isSubmitting}
                        min="1"
                        step="50"
                        placeholder="e.g. 2400"
                        className={`w-full px-3.5 py-2.5 bg-white border text-sm text-[#171615] placeholder-[#A39E95] transition-colors focus:outline-none focus:border-[#171615] disabled:opacity-60 ${
                          errors.projectArea ? "border-[#9A2D1F]" : "border-[#ECE7DF]"
                        }`}
                      />
                      {errors.projectArea && (
                        <p className="text-xs text-[#9A2D1F]">{errors.projectArea}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="estimate-budgetRange"
                        className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                      >
                        Budget Range <span className="text-[#8C877E] font-normal">(Optional)</span>
                      </label>
                      <div className="relative">
                        <select
                          id="estimate-budgetRange"
                          name="budgetRange"
                          value={formData.budgetRange}
                          onChange={handleInputChange}
                          disabled={isSubmitting}
                          className="w-full px-3.5 py-2.5 pr-9 bg-white border border-[#ECE7DF] text-sm text-[#171615] transition-colors focus:outline-none focus:border-[#171615] appearance-none disabled:opacity-60"
                        >
                          <option value="">Select Budget Preference</option>
                          {BUDGET_RANGES.map((range) => (
                            <option key={range} value={range}>
                              {range}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C877E]" />
                      </div>
                    </div>
                  </div>

                  {/* 5. Services Required (Multi-select) */}
                  <div className="space-y-2">
                    <span className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold">
                      Services Required{" "}
                      <span className="text-[#8C877E] font-normal">(Select all that apply)</span>
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {SERVICE_OPTIONS.map((service) => {
                        const isSelected = formData.servicesRequired.includes(service);
                        return (
                          <button
                            key={service}
                            type="button"
                            onClick={() => handleToggleService(service)}
                            disabled={isSubmitting}
                            aria-pressed={isSelected}
                            className={`px-3 py-2.5 border text-left text-xs font-sans transition-all flex items-center justify-between gap-2 cursor-pointer disabled:opacity-60 ${
                              isSelected
                                ? "bg-[#171615] text-[#FAF8F5] border-[#171615]"
                                : "bg-white text-[#171615] border-[#ECE7DF] hover:border-[#8C877E]"
                            }`}
                          >
                            <span className="truncate">{service}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#C5A880] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Conditional "Other" Service */}
                  {formData.servicesRequired.includes("Other") && (
                    <div className="space-y-1">
                      <label
                        htmlFor="estimate-otherService"
                        className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                      >
                        Describe Other Service <span className="text-[#9A2D1F]">*</span>
                      </label>
                      <input
                        type="text"
                        id="estimate-otherService"
                        name="otherService"
                        value={formData.otherService}
                        onChange={handleInputChange}
                        disabled={isSubmitting}
                        placeholder="e.g. Custom Art & Lighting Curation"
                        className={`w-full px-3.5 py-2.5 bg-white border text-sm text-[#171615] placeholder-[#A39E95] transition-colors focus:outline-none focus:border-[#171615] ${
                          errors.otherService ? "border-[#9A2D1F]" : "border-[#ECE7DF]"
                        }`}
                      />
                      {errors.otherService && (
                        <p className="text-xs text-[#9A2D1F]">{errors.otherService}</p>
                      )}
                    </div>
                  )}

                  {/* 6. Additional Requirements */}
                  <div className="space-y-1">
                    <label
                      htmlFor="estimate-requirements"
                      className="block text-xs font-sans uppercase tracking-[0.14em] text-[#171615] font-semibold"
                    >
                      Additional Requirements{" "}
                      <span className="text-[#8C877E] font-normal">(Optional)</span>
                    </label>
                    <textarea
                      id="estimate-requirements"
                      name="requirements"
                      rows={3}
                      value={formData.requirements}
                      onChange={handleInputChange}
                      disabled={isSubmitting}
                      placeholder="Share your preferred style, timeline, or specific rooms..."
                      className="w-full p-3.5 bg-white border border-[#ECE7DF] text-sm text-[#171615] placeholder-[#A39E95] transition-colors focus:outline-none focus:border-[#171615] resize-y disabled:opacity-60"
                    />
                  </div>

                  {/* Step 2 Actions */}
                  <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setErrors({});
                        setStep(1);
                      }}
                      disabled={isSubmitting}
                      className="btn-secondary sm:w-auto justify-center !h-12 disabled:opacity-60"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Personal Details</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary flex-1 justify-center !h-12 disabled:opacity-60 disabled:cursor-not-allowed group"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Generating Design Guide...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Design Guide</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
