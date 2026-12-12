import { Project } from "@/types";
import { getDjangoBaseUrl } from "@/lib/api";
import { getProjectBySlug } from "@/data/content";

const DEFAULT_PROJECT_IMAGE = "/images/projects/chevron-walnut-01.jpg";

/**
 * Resolves a project image URL from Django into a browser-loadable URL.
 * Relative `/media/...` paths served by Django are prefixed with the Django base URL,
 * while `/images/...` static assets and absolute `https://...` URLs are preserved.
 */
export function resolveProjectImageUrl(url?: string | null): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return DEFAULT_PROJECT_IMAGE;
  if (trimmed.startsWith("/media/")) {
    return `${getDjangoBaseUrl()}${trimmed}`;
  }
  return trimmed;
}

/**
 * Legacy sample/demo slugs from initial template seeding that must never
 * be rendered on public-facing pages.
 */
const SAMPLE_PROJECT_SLUGS = new Set([
  "colonnade-pavilion",
  "atrium-house",
  "contemporary-villa",
  "artisan-atelier-residence",
  "olive-grove-residence",
  "fluted-oak-gallery",
]);

export function isGenuineProjectSlug(slug?: string | null): boolean {
  if (!slug) return false;
  return !SAMPLE_PROJECT_SLUGS.has(slug.trim().toLowerCase());
}

/**
 * Maps a Django Project API payload into the frontend Project type.
 */
export function mapDjangoProjectToFrontend(p: any): Project {
  const rawCover = p.cover_image || (Array.isArray(p.gallery) && p.gallery[0]) || DEFAULT_PROJECT_IMAGE;
  const coverImage = resolveProjectImageUrl(rawCover);
  const rawGallery =
    Array.isArray(p.gallery) && p.gallery.length > 0
      ? p.gallery
      : Array.isArray(p.gallery_images) && p.gallery_images.length > 0
      ? p.gallery_images.map((img: any) => img.image_url).filter(Boolean)
      : [coverImage];
  const galleryImages = rawGallery.map((img: string) => resolveProjectImageUrl(img));

  return {
    id: String(p.id ?? p.slug),
    slug: p.slug,
    title: p.title,
    location: p.location || "",
    category: p.category || "Interior Design",
    propertyType: p.property_type || "Private Residence",
    year: p.year || "2025",
    area: p.area || "",
    shortDescription: p.short_description || "",
    description: p.description || p.short_description || "",
    designApproach: p.design_approach || "",
    coverImage,
    galleryImages,
    featured: Boolean(p.featured),
    createdAt: p.created_at,
    image: coverImage,
    imageAlt: `${p.title || "Design Temptation Project"}${p.location ? ` — ${p.location}` : ""}`,
  };
}

/**
 * Fetches projects from the Django backend (canonical source of truth).
 * Respects active/published flags if present on API payloads.
 */
export async function fetchProjectsFromBackend(params?: {
  featured?: boolean;
  category?: string;
}): Promise<{ ok: boolean; data: Project[] }> {
  try {
    const baseUrl = getDjangoBaseUrl();
    const query = new URLSearchParams();
    if (params?.featured !== undefined) {
      query.set("featured", String(params.featured));
    }
    if (params?.category && params.category !== "All") {
      query.set("category", params.category);
    }
    const qs = query.toString();
    const res = await fetch(`${baseUrl}/api/projects/${qs ? `?${qs}` : ""}`, {
      next: { revalidate: 15, tags: ["projects"] },
    });

    if (!res.ok) {
      return { ok: false, data: [] };
    }

    const raw = await res.json();
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : null;
    if (!list) {
      return { ok: false, data: [] };
    }

    const visible = list.filter(
      (item: any) =>
        item &&
        item.is_active !== false &&
        item.is_published !== false &&
        isGenuineProjectSlug(item.slug)
    );
    return {
      ok: visible.length > 0,
      data: visible.map(mapDjangoProjectToFrontend),
    };
  } catch {
    return { ok: false, data: [] };
  }
}

/**
 * Fetches a single project by slug from the Django backend.
 */
export async function fetchProjectBySlugFromBackend(slug: string): Promise<{
  ok: boolean;
  notFound?: boolean;
  data: Project | null;
}> {
  if (!isGenuineProjectSlug(slug)) {
    return { ok: true, notFound: true, data: null };
  }

  try {
    const baseUrl = getDjangoBaseUrl();
    const res = await fetch(`${baseUrl}/api/projects/${encodeURIComponent(slug)}/`, {
      next: { revalidate: 15, tags: ["projects"] },
    });

    if (res.status === 404) {
      const staticFallback = getProjectBySlug(slug);
      return staticFallback
        ? { ok: true, data: staticFallback }
        : { ok: true, notFound: true, data: null };
    }
    if (!res.ok) {
      return { ok: false, data: null };
    }

    const raw = await res.json();
    if (!raw || raw.is_active === false || raw.is_published === false || !isGenuineProjectSlug(raw.slug)) {
      return { ok: true, notFound: true, data: null };
    }

    return {
      ok: true,
      data: mapDjangoProjectToFrontend(raw),
    };
  } catch {
    return { ok: false, data: null };
  }
}
