const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

// Matches a full "scheme://" prefix, e.g. https:// or ftp://
const HAS_SCHEME_SLASHES = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;
// Matches a bare "scheme:" prefix, e.g. javascript: or mailto:
const HAS_SCHEME = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

/**
 * Normalize a user-entered target URL.
 * - Adds "https://" when no scheme is present (e.g. "example.com").
 * - Validates the result is a well-formed http/https URL.
 * - Rejects non-http(s) schemes (javascript:, data:, mailto:, file:, ...),
 *   which prevents stored-XSS-via-redirect if a target is ever rendered.
 *
 * Returns the normalized URL string, or null if invalid.
 */
export function normalizeUrl(input) {
  if (typeof input !== 'string') return null;
  let s = input.trim();
  if (!s) return null;

  if (!HAS_SCHEME_SLASHES.test(s)) {
    // A bare "scheme:" without "//" is something like javascript: or mailto: —
    // reject it rather than silently prefixing https://.
    if (HAS_SCHEME.test(s)) return null;
    s = 'https://' + s;
  }

  let url;
  try {
    url = new URL(s);
  } catch {
    return null;
  }

  if (!ALLOWED_PROTOCOLS.has(url.protocol)) return null;
  if (!url.hostname) return null;

  return url.toString();
}
