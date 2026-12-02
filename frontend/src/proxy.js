import { getSessionCookie } from "better-auth/cookies";
import { NextResponse } from "next/server";
const PUBLIC_PATHS = ["/", "/menu", "/login", "/register"];
export function proxy(request) {
    const { pathname } = request.nextUrl;
    const isPublic = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
    if (isPublic)
        return NextResponse.next();
    if (!getSessionCookie(request)) {
        return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
}
export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
