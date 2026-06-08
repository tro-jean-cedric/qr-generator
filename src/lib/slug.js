import { customAlphabet } from 'nanoid';

// URL-safe alphabet without ambiguous characters (no 0/o/1/l).
// 32 chars ^ 7 ≈ 34 billion combinations — plenty for a single-user tool,
// and short enough to keep the QR dense-but-scannable.
const nano = customAlphabet('23456789abcdefghijkmnpqrstuvwxyz', 7);

export function generateSlug() {
  return nano();
}

// Run `createFn(slug)` with freshly generated slugs, retrying on the rare
// unique-constraint collision (Prisma error code P2002). This relies on the DB
// unique index as the source of truth, which is race-safe — unlike a
// check-then-insert that two requests could both pass.
export async function withUniqueSlug(createFn, attempts = 5) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await createFn(generateSlug());
    } catch (e) {
      lastError = e;
      if (e?.code === 'P2002' && i < attempts - 1) continue;
      throw e;
    }
  }
  throw lastError;
}
