import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const authToken = request.cookies.get("auth-token");
  const userRole = request.cookies.get("user-role")?.value;

  const pathname = request.nextUrl.pathname;

  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isTeacherRoute = pathname.startsWith("/teacher");

  if ((isDashboardRoute || isTeacherRoute) && !authToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isDashboardRoute && userRole !== "ADMIN") {
    return NextResponse.redirect(new URL("/teacher", request.url));
  }

  if (isTeacherRoute && userRole !== "TEACHER") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/teacher/:path*"],
};