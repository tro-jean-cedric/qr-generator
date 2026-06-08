import { NextResponse } from 'next/server';

const COOKIE = 'qrgen_session';

// UX-only guard: bounce unauthenticated browser navigations to /login quickly.
// This only checks for the cookie's PRESENCE (the edge runtime can't easily
// decrypt the iron-session payload). The actual auth check happens server-side
// in the dashboard layout and in every protected API handler.
export function middleware(request) {
  if (!request.cookies.has(COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

// Scope strictly to dashboard pages so public routes (/r/:code, /login,
// /uploads/*, /api/*, static assets) are never intercepted.
export const config = {
  matcher: ['/dashboard/:path*'],
};
