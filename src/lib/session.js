import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const sessionOptions = {
  password: process.env.SESSION_SECRET || '',
  cookieName: 'qrgen_session',
  cookieOptions: {
    httpOnly: true,
    // Secure cookies in production (served behind HTTPS at the VPS proxy).
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  },
};

// iron-session reads/writes the Next.js cookie store. The encrypted session
// payload is just a single admin flag for this single-user app.
export async function getSession() {
  return getIronSession(cookies(), sessionOptions);
}

// Server-component / layout guard: redirect to /login when not authenticated.
// This is the real security boundary (middleware is only a UX redirect).
export async function requireSession() {
  const session = await getSession();
  if (session.isAdmin !== true) {
    redirect('/login');
  }
  return session;
}

// API-handler guard: returns a boolean so callers can respond with 401.
export async function isAuthenticated() {
  const session = await getSession();
  return session.isAdmin === true;
}
