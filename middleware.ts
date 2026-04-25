import { NextRequest, NextResponse } from "next/server";

import { env, hasAdminAuthConfig } from "@/lib/env";

const ADMIN_PATH_PREFIX = "/admin";
const BASIC_AUTH_REALM = 'Basic realm="Admin Dashboard", charset="UTF-8"';

const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "X-DNS-Prefetch-Control": "off",
};

const unauthorized = (message: string) =>
  new NextResponse(message, {
    status: 401,
    headers: {
      "WWW-Authenticate": BASIC_AUTH_REALM,
      ...securityHeaders,
      "Cache-Control": "no-store",
    },
  });

const serviceUnavailable = (message: string) =>
  new NextResponse(message, {
    status: 503,
    headers: {
      ...securityHeaders,
      "Cache-Control": "no-store",
    },
  });

const matchesAdminPath = (pathname: string): boolean =>
  pathname === ADMIN_PATH_PREFIX || pathname.startsWith(`${ADMIN_PATH_PREFIX}/`);

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }

  response.headers.set("Cache-Control", "no-store");

  if (!matchesAdminPath(request.nextUrl.pathname)) {
    return response;
  }

  if (!hasAdminAuthConfig()) {
    const host = request.headers.get("host") ?? "";
    const isLocalHost =
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("0.0.0.0");

    if (process.env.NODE_ENV === "production" && !isLocalHost) {
      return serviceUnavailable(
        "Admin dashboard is not configured. Set ADMIN_BASIC_AUTH_USER and ADMIN_BASIC_AUTH_PASSWORD.",
      );
    }

    return response;
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Basic ")) {
    return unauthorized("Authentication required.");
  }

  const encoded = authHeader.slice(6).trim();
  const decoded = Buffer.from(encoded, "base64").toString("utf-8");
  const separatorIndex = decoded.indexOf(":");

  if (separatorIndex <= 0) {
    return unauthorized("Invalid authentication format.");
  }

  const user = decoded.slice(0, separatorIndex);
  const password = decoded.slice(separatorIndex + 1);

  if (user !== env.adminBasicAuthUser || password !== env.adminBasicAuthPassword) {
    return unauthorized("Invalid credentials.");
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
