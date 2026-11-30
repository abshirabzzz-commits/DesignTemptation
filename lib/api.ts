import { AuthUser } from "@/types";

export function getDjangoBaseUrl(): string {
  // 1. If explicit environment variable is defined, normalize it
  const envUrl = process.env.NEXT_PUBLIC_DJANGO_API_URL;
  if (envUrl && envUrl.trim()) {
    let trimmed = envUrl.trim().replace(/\/+$/, "");
    if (trimmed.endsWith("/api")) {
      trimmed = trimmed.slice(0, -4);
    }
    // If running in browser on a live/remote host, reject localhost to prevent mixed-content failures
    if (typeof window !== "undefined") {
      const host = window.location.hostname;
      if (host !== "localhost" && host !== "127.0.0.1") {
        if (trimmed.includes("localhost") || trimmed.includes("127.0.0.1")) {
          return "https://designtemptation.onrender.com";
        }
      }
    }
    return trimmed;
  }

  // 2. In browser runtime: check hostname
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    // Only fall back to local Django if the visitor is running on localhost/127.0.0.1
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://127.0.0.1:8000";
    }
    return "https://designtemptation.onrender.com";
  }

  // 3. Server-side runtime: if in production or on Vercel, use deployed Render API
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    return "https://designtemptation.onrender.com";
  }

  // 4. Local development default
  return "http://127.0.0.1:8000";
}

export function getStoredToken(): string | null {
  return null;
}

export function setStoredToken(_token: string | null) {
  if (typeof window === "undefined") return;
  // Clean up any legacy client-side token so bearer tokens live only in HttpOnly cookies
  localStorage.removeItem("dt_auth_token");
}

/**
 * Synchronizes client token with Next.js server-side HttpOnly session cookies.
 * This enables Next.js 16 Proxy to enforce route protection securely without
 * relying on unverified client headers or client-side JavaScript cookies.
 */
export async function apiSyncSession(token: string | null): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (token) {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      return res.ok;
    } else {
      const res = await fetch("/api/auth/session", {
        method: "DELETE",
      });
      return res.ok;
    }
  } catch {
    return false;
  }
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {},
  useSameOriginProxy = false
): Promise<{ success: boolean; data?: T; message?: string; errors?: any; [key: string]: any }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };

  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = useSameOriginProxy ? cleanEndpoint : `${getDjangoBaseUrl()}${cleanEndpoint}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 401 && !endpoint.includes("/login")) {
        // Token was revoked or expired on backend: clear local and server session
        setStoredToken(null);
        apiSyncSession(null);
      }
      return {
        success: false,
        message: data.message || data.detail || `Request failed with status ${res.status}`,
        errors: data.errors || data,
        status: res.status,
      };
    }

    if (Array.isArray(data)) {
      return {
        success: true,
        data: data as unknown as T,
      };
    }

    return {
      success: true,
      data: (data && data.data !== undefined ? data.data : data) as unknown as T,
      ...data,
    };
  } catch (error: any) {
    const isNetworkFailure = error?.message === "Failed to fetch" || error?.name === "TypeError";
    const helpfulMessage = isNetworkFailure
      ? "Unable to reach studio servers. Please check your network connection or try again shortly."
      : error?.message || "Network error communicating with studio service.";
    return {
      success: false,
      message: helpfulMessage,
    };
  }
}

// ---------------------------------------------------------------------------
// Authentication API Calls
// ---------------------------------------------------------------------------
export async function apiRegister(payload: { name: string; email: string; password: string; phone?: string }) {
  return apiFetch<{ token: string; user: AuthUser }>(`/api/auth/register/`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiLogin(payload: { email: string; password: string }) {
  return apiFetch<{ token: string; user: AuthUser }>(`/api/auth/login/`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiGoogleAuth(credential: string) {
  return apiFetch<{ token: string; user: AuthUser }>(`/api/auth/google/`, {
    method: "POST",
    body: JSON.stringify({ credential }),
  });
}

export async function apiLogout() {
  return apiFetch(`/api/auth/proxy/logout/`, {
    method: "POST",
  }, true);
}

export async function apiGetMe() {
  return apiFetch<{ user: AuthUser }>(`/api/auth/proxy/me/`, {}, true);
}

export async function apiUpdateProfile(payload: {
  first_name?: string;
  last_name?: string;
  phone?: string;
  delivery_address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
}) {
  return apiFetch<{ user: AuthUser }>(`/api/auth/proxy/profile/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }, true);
}

export async function apiRequestPasswordReset(email: string) {
  return apiFetch(`/api/auth/password-reset/`, {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function apiConfirmPasswordReset(payload: {
  uid: string;
  token: string;
  new_password: string;
  confirm_password?: string;
}) {
  return apiFetch<{ is_staff?: boolean }>(`/api/auth/password-reset-confirm/`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiGetAdminEnquiries() {
  return apiFetch<any[]>(`/api/admin/proxy/enquiries/`, {}, true);
}

export async function apiUpdateEnquiryStatus(enquiryId: number, newStatus: string) {
  return apiFetch<any>(`/api/admin/proxy/enquiries/${enquiryId}/`, {
    method: "PATCH",
    body: JSON.stringify({ status: newStatus }),
  }, true);
}


// ---------------------------------------------------------------------------
// Overview & Customer Management APIs
// ---------------------------------------------------------------------------
export async function apiGetAdminOverview() {
  return apiFetch<{
    success: boolean;
    stats: {
      total_projects: number;
      total_enquiries: number;
      pending_enquiries: number;
      total_customers: number;
      total_active_services?: number;
      total_reviews?: number;
      pending_reviews?: number;
    };
    recent_enquiries: any[];
    recent_activities: any[];
  }>(`/api/admin/proxy/admin/overview/`, {}, true);
}

export async function apiGetAdminCustomers(search?: string) {
  const query = new URLSearchParams();
  if (search && search.trim()) query.set("search", search.trim());
  const qStr = query.toString();
  return apiFetch<{ success: boolean; count: number; data: any[] }>(`/api/admin/proxy/admin/customers/${qStr ? `?${qStr}` : ""}`, {}, true);
}

export async function apiGetAdminCustomerDetail(customerId: number) {
  return apiFetch<any>(`/api/admin/proxy/admin/customers/${customerId}/`, {}, true);
}

export async function apiDeleteEnquiry(enquiryId: number) {
  return apiFetch(`/api/admin/proxy/enquiries/${enquiryId}/`, {
    method: "DELETE",
  }, true);
}

// ---------------------------------------------------------------------------
// Project Management APIs
// ---------------------------------------------------------------------------
export async function apiGetAdminProjects(params: { category?: string; search?: string } = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== "All") query.set("category", params.category);
  if (params.search && params.search.trim()) query.set("search", params.search.trim());
  const qStr = query.toString();
  return apiFetch<any[]>(`/api/admin/proxy/projects/${qStr ? `?${qStr}` : ""}`, {}, true);
}

export async function apiCreateProject(payload: any) {
  return apiFetch<any>(`/api/admin/proxy/projects/`, {
    method: "POST",
    body: JSON.stringify(payload),
  }, true);
}

export async function apiUpdateProject(idOrSlug: string | number, payload: any) {
  return apiFetch<any>(`/api/admin/proxy/projects/${idOrSlug}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }, true);
}

export async function apiDeleteProject(idOrSlug: string | number) {
  return apiFetch(`/api/admin/proxy/projects/${idOrSlug}/`, {
    method: "DELETE",
  }, true);
}

// ---------------------------------------------------------------------------
// Reviews Moderation & Management APIs
// ---------------------------------------------------------------------------
export async function apiGetAdminReviews(params: { status?: string } = {}) {
  const query = new URLSearchParams();
  if (params.status && params.status !== "All") query.set("status", params.status.toLowerCase());
  const qStr = query.toString();
  return apiFetch<any[]>(`/api/admin/proxy/reviews/${qStr ? `?${qStr}` : ""}`, {}, true);
}

export async function apiCreateReview(payload: any) {
  return apiFetch<any>(`/api/admin/proxy/reviews/`, {
    method: "POST",
    body: JSON.stringify(payload),
  }, true);
}

export async function apiUpdateReview(reviewId: number, payload: any) {
  return apiFetch<any>(`/api/admin/proxy/reviews/${reviewId}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }, true);
}

export async function apiToggleReviewApproval(reviewId: number) {
  return apiFetch<{ success: boolean; is_approved: boolean; message: string }>(`/api/admin/proxy/reviews/${reviewId}/toggle_approval/`, {
    method: "POST",
  }, true);
}

export async function apiToggleReviewFeatured(reviewId: number) {
  return apiFetch<{ success: boolean; is_featured: boolean; message: string }>(`/api/admin/proxy/reviews/${reviewId}/toggle_featured/`, {
    method: "POST",
  }, true);
}

export async function apiDeleteReview(reviewId: number) {
  return apiFetch(`/api/admin/proxy/reviews/${reviewId}/`, {
    method: "DELETE",
  }, true);
}

// ---------------------------------------------------------------------------
// Services Management APIs
// ---------------------------------------------------------------------------
export async function apiGetAdminServices() {
  return apiFetch<any[]>(`/api/admin/proxy/services/`, {}, true);
}

export async function apiCreateService(payload: any) {
  return apiFetch<any>(`/api/admin/proxy/services/`, {
    method: "POST",
    body: JSON.stringify(payload),
  }, true);
}

export async function apiUpdateService(idOrSlug: string | number, payload: any) {
  return apiFetch<any>(`/api/admin/proxy/services/${idOrSlug}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }, true);
}

export async function apiDeleteService(idOrSlug: string | number) {
  return apiFetch(`/api/admin/proxy/services/${idOrSlug}/`, {
    method: "DELETE",
  }, true);
}

// ---------------------------------------------------------------------------
// Website Settings & Image Upload APIs
// ---------------------------------------------------------------------------
export async function apiGetSiteSettings() {
  return apiFetch<{ success: boolean; data: any }>(`/api/settings/`);
}

export async function apiUpdateSiteSettings(payload: any) {
  return apiFetch<{ success: boolean; data: any; message: string }>(`/api/admin/proxy/settings/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }, true);
}

export async function apiUploadImage(file: File): Promise<{ success: boolean; url?: string; message?: string }> {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch(`/api/admin/proxy/upload/`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      return {
        success: false,
        message: data.message || "Failed to upload image.",
      };
    }
    return {
      success: true,
      url: data.url,
      message: "Image uploaded successfully.",
    };
  } catch (err: any) {
    return {
      success: false,
      message: err.message || "Network error uploading image.",
    };
  }
}
