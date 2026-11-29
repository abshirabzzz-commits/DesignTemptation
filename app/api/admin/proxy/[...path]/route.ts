import { NextRequest, NextResponse } from "next/server";
import { getDjangoBaseUrl } from "@/lib/api";
import { verifySession, SESSION_COOKIE_NAME, TOKEN_COOKIE_NAME } from "@/lib/session";

export const dynamic = "force-dynamic";

const ALLOWED_ADMIN_PREFIXES = [
  "admin/",
  "projects",
  "enquiries",
  "reviews",
  "services",
  "settings",
  "upload",
];

async function handleAdminProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySession(sessionCookie);
  const token = request.cookies.get(TOKEN_COOKIE_NAME)?.value || session?.token;

  if (!session || !token) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  if (!session.is_staff) {
    return NextResponse.json(
      { success: false, message: "Administrator privileges required." },
      { status: 403 }
    );
  }

  const { path } = await context.params;
  const joinedPath = (path || []).join("/").replace(/^\/+|\/+$/g, "");
  if (
    !joinedPath ||
    joinedPath.includes("..") ||
    !ALLOWED_ADMIN_PREFIXES.some(
      (prefix) => joinedPath === prefix.replace(/\/$/, "") || joinedPath.startsWith(prefix)
    )
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid admin API target." },
      { status: 400 }
    );
  }

  const search = request.nextUrl.search || "";
  const targetUrl = `${getDjangoBaseUrl()}/api/${joinedPath}/${search}`;

  const headers = new Headers();
  headers.set("Authorization", `Token ${token}`);

  let body: BodyInit | undefined;
  const contentType = request.headers.get("content-type") || "";
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (contentType.includes("multipart/form-data")) {
      body = await request.formData();
    } else {
      const text = await request.text();
      if (text) {
        body = text;
        headers.set("Content-Type", contentType || "application/json");
      }
    }
  }

  try {
    const djangoRes = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });

    if (djangoRes.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    const resData = await djangoRes.json().catch(() => ({}));
    return NextResponse.json(resData, { status: djangoRes.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to reach studio backend service." },
      { status: 502 }
    );
  }
}

export const GET = handleAdminProxy;
export const POST = handleAdminProxy;
export const PATCH = handleAdminProxy;
export const PUT = handleAdminProxy;
export const DELETE = handleAdminProxy;
