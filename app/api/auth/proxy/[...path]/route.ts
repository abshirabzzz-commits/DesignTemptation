import { NextRequest, NextResponse } from "next/server";
import { getDjangoBaseUrl } from "@/lib/api";
import { verifySession, SESSION_COOKIE_NAME, TOKEN_COOKIE_NAME } from "@/lib/session";

export const dynamic = "force-dynamic";

const ALLOWED_AUTH_PATHS = new Set(["me", "profile", "logout"]);

async function handleAuthProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySession(sessionCookie);
  const token = request.cookies.get(TOKEN_COOKIE_NAME)?.value || session?.token;

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Not authenticated." },
      { status: 401 }
    );
  }

  const { path } = await context.params;
  const joinedPath = (path || []).join("/").replace(/^\/+|\/+$/g, "");
  if (!ALLOWED_AUTH_PATHS.has(joinedPath)) {
    return NextResponse.json(
      { success: false, message: "Invalid auth endpoint." },
      { status: 400 }
    );
  }

  const targetUrl = `${getDjangoBaseUrl()}/api/auth/${joinedPath}/`;
  const headers: Record<string, string> = {
    Authorization: `Token ${token}`,
  };

  let body: string | undefined;
  if (request.method !== "GET" && request.method !== "HEAD") {
    const text = await request.text();
    if (text) {
      body = text;
      headers["Content-Type"] = "application/json";
    }
  }

  try {
    const djangoRes = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });

    const data = await djangoRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: djangoRes.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to reach authentication service." },
      { status: 502 }
    );
  }
}

export const GET = handleAuthProxy;
export const POST = handleAuthProxy;
export const PATCH = handleAuthProxy;
