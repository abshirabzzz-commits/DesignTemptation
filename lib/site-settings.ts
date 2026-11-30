import { SiteSettingsData } from "@/types";
import { BRAND } from "@/data/content";
import { getDjangoBaseUrl } from "@/lib/api";

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  studio_name: BRAND.name,
  tagline: BRAND.tagline,
  email: BRAND.email,
  phone: "+91 8951022421",
  address_line1: `${BRAND.address.street}, ${BRAND.address.locality}`,
  city: BRAND.address.city,
  state: BRAND.address.state,
  postal_code: BRAND.address.postalCode,
  country: BRAND.address.country,
  hero_heading: "SPATIAL POETRY IN FORM & LIGHT",
  hero_subheading:
    "An interior architecture and design atelier in Bengaluru creating quiet, contemplative sanctuaries of monumental tactility, natural light, and bespoke joinery.",
  instagram_url: "https://www.instagram.com/_design_temptation_?avpt=M2Y4ZWZjNGliaHd1",
  maps_url: BRAND.googleMapsUrl,
};

const PLACEHOLDER_PHONE_DIGITS = new Set([
  "919876543210",
  "9876543210",
  "919539666347",
  "9539666347",
]);

export function resolveOfficialPhone(rawPhone?: string): string {
  const trimmed = (rawPhone || "").trim();
  const digits = trimmed.replace(/\D/g, "");
  if (!digits || PLACEHOLDER_PHONE_DIGITS.has(digits)) {
    return DEFAULT_SITE_SETTINGS.phone;
  }
  return trimmed;
}

export function resolveOfficialInstagramUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || "").trim();
  if (
    !trimmed ||
    trimmed.includes("instagram.com/designtemptation") ||
    trimmed === "https://www.instagram.com/_design_temptation_/" ||
    trimmed === "https://www.instagram.com/_design_temptation_"
  ) {
    return DEFAULT_SITE_SETTINGS.instagram_url;
  }
  return trimmed;
}

/**
 * Normalizes a phone string into WhatsApp wa.me digits (e.g. "+91 8951022421" -> "918951022421").
 */
export function formatWhatsAppDigits(rawPhone?: string): string {
  const digits = resolveOfficialPhone(rawPhone).replace(/\D/g, "");
  if (!digits) return "918951022421";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppUrl(rawPhone?: string, prefilledMessage?: string): string {
  const digits = formatWhatsAppDigits(rawPhone);
  if (prefilledMessage) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(prefilledMessage)}`;
  }
  return `https://wa.me/${digits}`;
}

export function buildTelHref(rawPhone?: string): string {
  const cleaned = (rawPhone || DEFAULT_SITE_SETTINGS.phone).replace(/[^\d+]/g, "");
  return `tel:${cleaned || "+918951022421"}`;
}

/**
 * Fetches public Website Settings from Django `/api/settings/` with short ISR revalidation.
 * Falls back safely to DEFAULT_SITE_SETTINGS if the backend is unavailable.
 */
export async function fetchSiteSettings(): Promise<SiteSettingsData> {
  try {
    const baseUrl = getDjangoBaseUrl();
    const res = await fetch(`${baseUrl}/api/settings/`, {
      next: { revalidate: 15, tags: ["site-settings"] },
    });
    if (!res.ok) return DEFAULT_SITE_SETTINGS;

    const json = await res.json();
    const data = json?.data ?? json;
    if (!data || typeof data !== "object") return DEFAULT_SITE_SETTINGS;

    return {
      ...DEFAULT_SITE_SETTINGS,
      studio_name: data.studio_name || DEFAULT_SITE_SETTINGS.studio_name,
      tagline: data.tagline || DEFAULT_SITE_SETTINGS.tagline,
      email: data.email || DEFAULT_SITE_SETTINGS.email,
      phone: resolveOfficialPhone(data.phone),
      address_line1: data.address_line1 || DEFAULT_SITE_SETTINGS.address_line1,
      city: data.city || DEFAULT_SITE_SETTINGS.city,
      state: data.state || DEFAULT_SITE_SETTINGS.state,
      postal_code: data.postal_code || DEFAULT_SITE_SETTINGS.postal_code,
      country: data.country || DEFAULT_SITE_SETTINGS.country,
      hero_heading: data.hero_heading || DEFAULT_SITE_SETTINGS.hero_heading,
      hero_subheading: data.hero_subheading || DEFAULT_SITE_SETTINGS.hero_subheading,
      instagram_url: resolveOfficialInstagramUrl(data.instagram_url),
      maps_url: data.maps_url || DEFAULT_SITE_SETTINGS.maps_url,
      updated_at: data.updated_at,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
