import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicPaths = ["/", "/auth/login", "/auth/register"];
const appPrefix = "/app";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isPublic = publicPaths.some((p) => pathname === p || pathname.startsWith("/auth"));
  const isApp = pathname.startsWith(appPrefix);

  if (isApp) {
    const token = req.cookies.get("thinktrace_access")?.value;
    if (!token) {
      const login = new URL("/auth/login", req.url);
      login.searchParams.set("from", pathname);
      return NextResponse.redirect(login);
    }
  }

  if (!isPublic && !isApp && pathname !== "/auth/logout") {
    const token = req.cookies.get("thinktrace_access")?.value;
    if (token && (pathname === "/auth/login" || pathname === "/auth/register")) {
      return NextResponse.redirect(new URL("/app", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/auth/login", "/auth/register"],
};
