import { headers } from 'next/headers';

// Server-side base URL used to build the short links encoded in QR codes.
// Prefers the configured env var (runtime-configurable — no rebuild needed to
// change the domain) and falls back to the request headers behind the proxy.
export function getBaseUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_BASE_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  const h = headers();
  const host = h.get('x-forwarded-host') || h.get('host');
  const proto = h.get('x-forwarded-proto') || 'http';
  return host ? `${proto}://${host}` : '';
}
