import { describe, it, expect, vi } from 'vitest';
import { generateSlug, withUniqueSlug } from '../src/lib/slug.js';

describe('generateSlug', () => {
  it('produces a 7-char slug from the unambiguous alphabet', () => {
    const s = generateSlug();
    expect(s).toHaveLength(7);
    expect(s).toMatch(/^[23456789abcdefghijkmnpqrstuvwxyz]{7}$/);
  });

  it('produces different slugs on successive calls', () => {
    expect(generateSlug()).not.toBe(generateSlug());
  });
});

describe('withUniqueSlug', () => {
  it('returns immediately on first success', async () => {
    const createFn = vi.fn(async (slug) => ({ slug }));
    const result = await withUniqueSlug(createFn);
    expect(createFn).toHaveBeenCalledTimes(1);
    expect(result.slug).toHaveLength(7);
  });

  it('retries on a P2002 collision then succeeds', async () => {
    let calls = 0;
    const createFn = vi.fn(async (slug) => {
      calls += 1;
      if (calls === 1) {
        const e = new Error('Unique constraint failed');
        e.code = 'P2002';
        throw e;
      }
      return { slug };
    });
    const result = await withUniqueSlug(createFn);
    expect(createFn).toHaveBeenCalledTimes(2);
    expect(result.slug).toHaveLength(7);
  });

  it('rethrows non-P2002 errors immediately', async () => {
    const createFn = vi.fn(async () => {
      const e = new Error('boom');
      e.code = 'P2003';
      throw e;
    });
    await expect(withUniqueSlug(createFn)).rejects.toThrow('boom');
    expect(createFn).toHaveBeenCalledTimes(1);
  });

  it('gives up after the attempt limit on persistent collisions', async () => {
    const createFn = vi.fn(async () => {
      const e = new Error('dup');
      e.code = 'P2002';
      throw e;
    });
    await expect(withUniqueSlug(createFn, 3)).rejects.toThrow('dup');
    expect(createFn).toHaveBeenCalledTimes(3);
  });
});
