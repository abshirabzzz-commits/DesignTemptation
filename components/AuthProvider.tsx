"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { AlertCircle, X } from "lucide-react";
import { AuthUser } from "@/types";
import {
  apiGetMe,
  apiLogin,
  apiRegister,
  apiGoogleAuth,
  apiLogout,
  apiUpdateProfile,
  getStoredToken,
  setStoredToken,
  apiSyncSession,
} from "@/lib/api";

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; errors?: any }>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<{ success: boolean; message?: string; errors?: any }>;
  loginWithGoogle: (credential: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: any) => Promise<{ success: boolean; message?: string; errors?: any }>;
  isAuthModalOpen: boolean;
  authModalTab: "signin" | "signup" | "forgot";
  authModalMessage: string | null;
  openAuthModal: (tab?: "signin" | "signup" | "forgot", message?: string) => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"signin" | "signup" | "forgot">("signin");
  const [authModalMessage, setAuthModalMessage] = useState<string | null>(null);
  const [authFeedback, setAuthFeedback] = useState<string | null>(null);

  const openAuthModal = useCallback((tab: "signin" | "signup" | "forgot" = "signin", message?: string) => {
    setAuthModalTab(tab);
    setAuthModalMessage(message || null);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setAuthModalMessage(null);
  }, []);

  // Initial authentication check via HttpOnly session cookie
  useEffect(() => {
    async function loadUser() {
      setStoredToken(null);
      try {
        const sessionRes = await fetch("/api/auth/session", { cache: "no-store" });
        const sessionData = await sessionRes.json().catch(() => ({}));
        if (!sessionRes.ok || !sessionData?.authenticated) {
          setUser(null);
          return;
        }

        const res = await apiGetMe();
        if (res.success && res.user) {
          setUser(res.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadUser();
  }, []);

  // Check URL query parameters for proxy auth redirects
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const authAction = params.get("auth");
    const nextUrl = params.get("next");

    if (authAction === "signin") {
      const msg = nextUrl?.includes("admin")
        ? "Please sign in with administrator credentials to access the studio dashboard."
        : "Please sign in to proceed.";
      openAuthModal("signin", msg);
    } else if (authAction === "forgot") {
      openAuthModal("forgot");
    } else if (authAction === "denied") {
      setAuthFeedback("Access Denied: Your account does not have administrator privileges.");
      setTimeout(() => setAuthFeedback(null), 8000);
    }
  }, [openAuthModal]);

  const login = async (email: string, password: string) => {
    const res = await apiLogin({ email, password });
    if (res.success && res.token && res.user) {
      setStoredToken(res.token);
      const synced = await apiSyncSession(res.token);
      if (!synced) {
        return {
          success: false,
          message: "Unable to establish secure session cookie. Please try again.",
        };
      }
      setUser(res.user);
      setIsAuthModalOpen(false);
      setAuthModalMessage(null);

      // If next destination is present in query params, redirect appropriately
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const nextUrl = params.get("next");
        if (nextUrl) {
          if (nextUrl.includes("admin") && !res.user.is_staff) {
            // Non-admin trying to access admin: do not redirect to admin
            setAuthFeedback("Access Denied: Your account does not have administrator privileges.");
          } else {
            window.location.href = nextUrl;
          }
        }
      }

      return { success: true };
    }
    return {
      success: false,
      message: res.message || "Invalid email or password.",
      errors: res.errors,
    };
  };

  const register = async (name: string, email: string, password: string, phone?: string) => {
    const res = await apiRegister({ name, email, password, phone });
    if (res.success && res.token && res.user) {
      setStoredToken(res.token);
      const synced = await apiSyncSession(res.token);
      if (!synced) {
        return {
          success: false,
          message: "Account created, but session setup failed. Please sign in.",
        };
      }
      setUser(res.user);
      setIsAuthModalOpen(false);
      setAuthModalMessage(null);
      return { success: true };
    }
    return {
      success: false,
      message: res.message || "Registration failed. Please check the fields.",
      errors: res.errors,
    };
  };

  const loginWithGoogle = async (credential: string) => {
    const res = await apiGoogleAuth(credential);
    if (res.success && res.token && res.user) {
      setStoredToken(res.token);
      const synced = await apiSyncSession(res.token);
      if (!synced) {
        return {
          success: false,
          message: "Unable to establish secure session cookie. Please try again.",
        };
      }
      setUser(res.user);
      setIsAuthModalOpen(false);
      setAuthModalMessage(null);

      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const nextUrl = params.get("next");
        if (nextUrl) {
          if (nextUrl.includes("admin") && !res.user.is_staff) {
            setAuthFeedback("Access Denied: Your account does not have administrator privileges.");
          } else {
            window.location.href = nextUrl;
          }
        }
      }

      return { success: true };
    }
    return {
      success: false,
      message: res.message || "Google authentication failed.",
    };
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch {
      // Ignore network errors on logout
    }
    await apiSyncSession(null);
    setStoredToken(null);
    setUser(null);
    setAuthFeedback(null);
  };

  const updateProfile = async (data: any) => {
    const res = await apiUpdateProfile(data);
    if (res.success && res.user) {
      setUser(res.user);
      return { success: true, message: res.message };
    }
    return {
      success: false,
      message: res.message || "Failed to update profile.",
      errors: res.errors,
    };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        loginWithGoogle,
        logout,
        updateProfile,
        isAuthModalOpen,
        authModalTab,
        authModalMessage,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}

      {authFeedback && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 max-w-sm sm:max-w-md bg-[#171615] text-[#FAF8F5] px-4 sm:px-5 py-3.5 shadow-2xl border border-[#32302D] flex items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          <div className="flex items-center gap-2.5 text-xs font-medium tracking-wide">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{authFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setAuthFeedback(null)}
            className="text-[#8C877E] hover:text-[#FAF8F5] p-1 transition-colors shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </aside>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
