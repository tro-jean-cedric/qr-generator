import path from 'node:path';
import { promises as fs } from 'node:fs';

// Logo uploads live here. In Docker this is a mounted volume (/app/uploads)
// so files survive container rebuilds.
export const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

// v1 allows raster logos only (PNG/JPEG). SVG is excluded because it can carry
// scripts. Maps MIME type -> file extension.
export const ALLOWED_LOGO_TYPES = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
};

export const CONTENT_TYPE_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

export function maxLogoBytes() {
  const n = parseInt(process.env.MAX_LOGO_BYTES || '512000', 10);
  return Number.isFinite(n) && n > 0 ? n : 512000;
}

export async function ensureUploadsDir() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

// Resolve a stored relative filename to an absolute path inside UPLOADS_DIR,
// rejecting anything that escapes the directory (path-traversal guard).
export function resolveUploadPath(relname) {
  if (typeof relname !== 'string' || !relname) return null;
  const base = path.resolve(UPLOADS_DIR);
  const resolved = path.resolve(base, relname);
  if (resolved !== base && !resolved.startsWith(base + path.sep)) {
    return null;
  }
  return resolved;
}

// Best-effort delete of a stored logo file; never throws.
export async function deleteUpload(relname) {
  const abs = resolveUploadPath(relname);
  if (!abs) return;
  await fs.rm(abs, { force: true }).catch(() => {});
}
