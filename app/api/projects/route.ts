import { NextRequest, NextResponse } from "next/server";
import { PROJECTS } from "@/data/content";
import { fetchProjectsFromBackend } from "@/lib/projects";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") ?? undefined;
    const featuredParam = searchParams.get("featured");
    const featured =
      featuredParam !== null && featuredParam !== ""
        ? featuredParam.toLowerCase() === "true" || featuredParam === "1"
        : undefined;

    const backendResult = await fetchProjectsFromBackend({ category, featured });
    if (backendResult.ok) {
      return NextResponse.json({
        success: true,
        count: backendResult.data.length,
        data: backendResult.data,
      });
    }

    // Fallback to static catalog only if backend is unreachable
    let result = [...PROJECTS];

    if (category && category !== "All") {
      result = result.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (featured !== undefined) {
      result = result.filter((p) => Boolean(p.featured) === featured);
    }

    return NextResponse.json({
      success: true,
      count: result.length,
      data: result,
    });
  } catch (error) {
    console.error("Projects API error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to retrieve projects." },
      { status: 500 }
    );
  }
}
