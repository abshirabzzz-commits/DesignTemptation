/**
 * Site configuration and canonical URL helpers for DESIGN TEMPTATION.
 */

export const PRODUCTION_SITE_URL = "https://www.designtemptation.com";

export const SITE_URL: string = (() => {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (process.env.NODE_ENV === "development") {
    return configured || "http://localhost:3000";
  }
  // In production, never let Vercel preview/default *.vercel.app URLs override the custom domain.
  if (configured && !configured.includes(".vercel.app")) {
    return configured;
  }
  return PRODUCTION_SITE_URL;
})();

export const SITE_NAME = "DESIGN TEMPTATION";
export const SITE_TAGLINE = "INTERIORS & ARCHITECTURE";
export const DEFAULT_TITLE = "DESIGN TEMPTATION | Interior Designers in Bengaluru";
export const DEFAULT_DESCRIPTION =
  "Luxury residential and commercial interior design, architecture, and turnkey execution in Bengaluru by DESIGN TEMPTATION. Book a studio consultation.";

export function getCanonicalUrl(path: string = ""): string {
  if (!path || path === "/") return SITE_URL;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function getAbsoluteUrl(urlOrPath: string): string {
  const trimmed = (urlOrPath || "").trim();
  if (!trimmed) return SITE_URL;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return getCanonicalUrl(trimmed);
}

export function buildBreadcrumbSchema(
  items: ReadonlyArray<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: getCanonicalUrl(item.path),
    })),
  };
}
