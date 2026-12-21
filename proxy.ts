import { NextResponse, type NextRequest } from "next/server";
import { readStaffSessionToken, STAFF_SESSION_COOKIE } from "@/lib/auth/token";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const session = readStaffSessionToken(request.cookies.get(STAFF_SESSION_COOKIE)?.value);

  if (path.startsWith("/admin") && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
