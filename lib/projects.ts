import { Project } from "@/types";
import { getDjangoBaseUrl } from "@/lib/api";

const DEFAULT_PROJECT_IMAGE = "/images/projects/chevron-walnut-01.jpg";

/**
 * Maps a Django Project API payload into the frontend Project type.
 */
export function mapDjangoProjectToFrontend(p: any): Project {
  const coverImage = p.cover_image || (Array.isArray(p.gallery) && p.gallery[0]) || DEFAULT_PROJECT_IMAGE;
  const galleryImages =
    Array.isArray(p.gallery) && p.gallery.length > 0
      ? p.gallery
      : Array.isArray(p.gallery_images) && p.gallery_images.length > 0
      ? p.gallery_images.map((img: any) => img.image_url).filter(Boolean)
      : [coverImage];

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
      next: { revalidate: 15 },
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
      (item: any) => item && item.is_active !== false && item.is_published !== false
    );
    return {
      ok: true,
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
  try {
    const baseUrl = getDjangoBaseUrl();
    const res = await fetch(`${baseUrl}/api/projects/${encodeURIComponent(slug)}/`, {
      next: { revalidate: 15 },
    });

    if (res.status === 404) {
      return { ok: true, notFound: true, data: null };
    }
    if (!res.ok) {
      return { ok: false, data: null };
    }

    const raw = await res.json();
    if (!raw || raw.is_active === false || raw.is_published === false) {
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
