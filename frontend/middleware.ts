import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("tripstay_token")?.value;

  // Admin routes
  if (pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login?redirect=" + pathname, request.url));
    }
  }

  // Guest protected routes
  if (pathname.startsWith("/bookings")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login?redirect=" + pathname, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/bookings/:path*"],
};
