"use client";

import React, { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { apiConfirmPasswordReset } from "@/lib/api";
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const uid = searchParams.get("uid")?.trim() || "";
  const token = searchParams.get("token")?.trim() || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [tokenState, setTokenState] = useState<"valid" | "missing" | "expired" | "invalid">("valid");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isStaffAccount, setIsStaffAccount] = useState(false);

  useEffect(() => {
    if (!uid || !token) {
      setTokenState("missing");
      setErrorMessage("This password reset link is incomplete or invalid.");
    } else {
      setTokenState("valid");
    }
  }, [uid, token]);

  useEffect(() => {
    if (!isSuccess) return;
    const target = isStaffAccount ? "/?auth=signin&next=/admin-dashboard" : "/?auth=signin";
    const timer = setTimeout(() => {
      router.push(target);
    }, 2500);
    return () => clearTimeout(timer);
  }, [isSuccess, isStaffAccount, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || tokenState === "missing") return;

    setErrorMessage(null);

    if (newPassword.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify both fields.");
      return;
    }

    setIsSubmitting(true);
    const res = await apiConfirmPasswordReset({
      uid,
      token,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    setIsSubmitting(false);

    if (res.success) {
      setIsStaffAccount(Boolean(res.is_staff));
      setIsSuccess(true);
      return;
    }

    let msg = res.message || "Unable to reset password. Please request a new reset link.";
    if (res.errors) {
      const firstErr =
        res.errors.token?.[0] ||
        res.errors.uid?.[0] ||
        res.errors.new_password?.[0] ||
        res.errors.confirm_password?.[0] ||
        res.errors.non_field_errors?.[0] ||
        res.errors.detail;
      if (firstErr) {
        msg = Array.isArray(firstErr) ? firstErr[0] : String(firstErr);
      }
    }

    const lower = msg.toLowerCase();
    if (lower.includes("expired")) {
      setTokenState("expired");
    } else if (lower.includes("invalid") || lower.includes("already been used")) {
      setTokenState("invalid");
    }
    setErrorMessage(msg);
  };

  const loginHref = isStaffAccount ? "/?auth=signin&next=/admin-dashboard" : "/?auth=signin";

  return (
    <div className="w-full max-w-md bg-white border border-[#ECE7DF] shadow-sm p-7 sm:p-9 space-y-6">
      <div className="text-center space-y-2">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#8C877E] font-medium">
          DESIGN TEMPTATION
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl text-[#171615] font-light">
          Reset Your Password
        </h1>
        <p className="text-xs text-[#5A5752] font-light leading-relaxed">
          Choose a strong new password for your Design Temptation account.
        </p>
      </div>

      {isSuccess ? (
        <div className="space-y-5 text-center py-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 stroke-[1.5]" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-xl text-[#171615]">Password Updated</h2>
            <p className="text-xs text-[#5A5752] leading-relaxed">
              Your password has been reset securely. Redirecting you to sign in...
            </p>
          </div>
          <Link
            href={loginHref}
            className="btn-primary w-full !h-11 inline-flex items-center justify-center text-xs font-semibold tracking-[0.16em] uppercase"
          >
            Continue to Sign In
          </Link>
        </div>
      ) : tokenState === "missing" || tokenState === "expired" || tokenState === "invalid" ? (
        <div className="space-y-5 text-center py-2">
          <div className="p-4 bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-2.5 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{errorMessage}</span>
          </div>
          <div className="space-y-2.5">
            <Link
              href="/?auth=forgot"
              className="btn-primary w-full !h-11 inline-flex items-center justify-center text-xs font-semibold tracking-[0.16em] uppercase"
            >
              Request New Reset Link
            </Link>
            <Link
              href="/?auth=signin"
              className="inline-flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider text-[#8C877E] hover:text-[#171615] transition-colors pt-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="new-password"
              className="text-[11px] uppercase tracking-wider text-[#5A5752] font-medium block"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showNewPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full bg-white border border-[#ECE7DF] px-3.5 py-2.5 pl-9 pr-9 text-xs text-[#171615] focus:outline-none focus:border-[#171615] transition-colors"
              />
              <Lock className="w-4 h-4 text-[#8C877E] absolute left-3 top-3 stroke-[1.5]" />
              <button
                type="button"
                onClick={() => setShowNewPassword((v) => !v)}
                className="absolute right-3 top-3 text-[#8C877E] hover:text-[#171615]"
                aria-label={showNewPassword ? "Hide password" : "Show password"}
              >
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4 stroke-[1.5]" />
                ) : (
                  <Eye className="w-4 h-4 stroke-[1.5]" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="confirm-password"
              className="text-[11px] uppercase tracking-wider text-[#5A5752] font-medium block"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                className="w-full bg-white border border-[#ECE7DF] px-3.5 py-2.5 pl-9 pr-9 text-xs text-[#171615] focus:outline-none focus:border-[#171615] transition-colors"
              />
              <Lock className="w-4 h-4 text-[#8C877E] absolute left-3 top-3 stroke-[1.5]" />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute right-3 top-3 text-[#8C877E] hover:text-[#171615]"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4 stroke-[1.5]" />
                ) : (
                  <Eye className="w-4 h-4 stroke-[1.5]" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full !h-11 text-xs font-semibold tracking-[0.16em] uppercase disabled:opacity-50 mt-2 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Updating Password...</span>
              </span>
            ) : (
              <span>Update Password</span>
            )}
          </button>

          <div className="text-center pt-2">
            <Link
              href="/?auth=signin"
              className="text-xs uppercase tracking-wider text-[#8C877E] hover:text-[#171615] transition-colors"
            >
              Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#171615]">
      <Header />
      <main className="flex-1 pt-28 pb-20 px-4 flex items-center justify-center">
        <Suspense
          fallback={
            <div className="w-full max-w-md bg-white border border-[#ECE7DF] p-8 text-center text-xs text-[#8C877E]">
              Loading password reset...
            </div>
          }
        >
          <ResetPasswordContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
