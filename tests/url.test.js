import { describe, it, expect } from 'vitest';
import { normalizeUrl } from '../src/lib/url.js';

describe('normalizeUrl', () => {
  it('prepends https:// when the scheme is missing', () => {
    expect(normalizeUrl('example.com')).toBe('https://example.com/');
  });

  it('keeps an existing http URL with a path', () => {
    expect(normalizeUrl('http://example.com/path')).toBe(
      'http://example.com/path'
    );
  });

  it('keeps an existing https URL', () => {
    expect(normalizeUrl('https://example.com')).toBe('https://example.com/');
  });

  it('trims surrounding whitespace', () => {
    expect(normalizeUrl('  example.com  ')).toBe('https://example.com/');
  });

  it('rejects javascript: scheme', () => {
    expect(normalizeUrl('javascript:alert(1)')).toBeNull();
  });

  it('rejects data: scheme', () => {
    expect(normalizeUrl('data:text/html,hi')).toBeNull();
  });

  it('rejects mailto: scheme', () => {
    expect(normalizeUrl('mailto:foo@bar.com')).toBeNull();
  });

  it('rejects ftp: scheme', () => {
    expect(normalizeUrl('ftp://example.com')).toBeNull();
  });

  it('rejects empty / non-string input', () => {
    expect(normalizeUrl('')).toBeNull();
    expect(normalizeUrl('   ')).toBeNull();
    expect(normalizeUrl(null)).toBeNull();
    expect(normalizeUrl(undefined)).toBeNull();
  });

  it('rejects a scheme with no host', () => {
    expect(normalizeUrl('https://')).toBeNull();
  });
});
