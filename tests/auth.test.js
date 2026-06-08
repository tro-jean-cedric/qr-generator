import { describe, it, expect, beforeAll } from 'vitest';
import bcrypt from 'bcryptjs';
import { verifyPassword } from '../src/lib/auth.js';

describe('verifyPassword', () => {
  beforeAll(() => {
    process.env.APP_PASSWORD_HASH = bcrypt.hashSync('s3cret', 10);
  });

  it('accepts the correct password', async () => {
    expect(await verifyPassword('s3cret')).toBe(true);
  });

  it('rejects an incorrect password', async () => {
    expect(await verifyPassword('wrong')).toBe(false);
  });

  it('rejects empty / non-string input', async () => {
    expect(await verifyPassword('')).toBe(false);
    expect(await verifyPassword(undefined)).toBe(false);
  });

  it('returns false when no hash is configured', async () => {
    const prev = process.env.APP_PASSWORD_HASH;
    delete process.env.APP_PASSWORD_HASH;
    expect(await verifyPassword('s3cret')).toBe(false);
    process.env.APP_PASSWORD_HASH = prev;
  });
});
