import { NextResponse } from "next/server";
import { verifySession, SESSION_COOKIE } from "@/lib/session";

const PROTECTED = ["/dashboard", "/calendar", "/locations", "/programs/new", "/profile"];

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const needsAuth = PROTECTED.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
  if (!needsAuth) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  if (!session) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/calendar/:path*",
    "/locations/:path*",
    "/programs/new",
    "/profile/:path*",
  ],
};
