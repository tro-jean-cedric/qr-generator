import { describe, it, expect } from 'vitest';
import {
  sanitizeColor,
  sanitizeDotStyle,
  buildQrOptions,
} from '../src/lib/qrOptions.js';

describe('sanitizeColor', () => {
  it('accepts a valid 6-digit hex', () => {
    expect(sanitizeColor('#aabbcc', '#000000')).toBe('#aabbcc');
  });

  it('lowercases hex', () => {
    expect(sanitizeColor('#AABBCC', '#000000')).toBe('#aabbcc');
  });

  it('falls back on invalid input', () => {
    expect(sanitizeColor('red', '#000000')).toBe('#000000');
    expect(sanitizeColor('#fff', '#000000')).toBe('#000000'); // 3-digit not allowed
    expect(sanitizeColor(undefined, '#123456')).toBe('#123456');
  });
});

describe('sanitizeDotStyle', () => {
  it('accepts an allowed style', () => {
    expect(sanitizeDotStyle('dots')).toBe('dots');
  });

  it('falls back to square on anything else', () => {
    expect(sanitizeDotStyle('triangles')).toBe('square');
    expect(sanitizeDotStyle(undefined)).toBe('square');
  });
});

describe('buildQrOptions', () => {
  it('uses H error correction with a logo and M without', () => {
    expect(
      buildQrOptions({ data: 'x', logoUrl: '/uploads/a.png' }).qrOptions
        .errorCorrectionLevel
    ).toBe('H');
    expect(buildQrOptions({ data: 'x' }).qrOptions.errorCorrectionLevel).toBe(
      'M'
    );
  });

  it('sets the encoded data, colors, and dot style', () => {
    const o = buildQrOptions({
      data: 'https://e/r/abc',
      fgColor: '#111111',
      bgColor: '#eeeeee',
      dotStyle: 'rounded',
    });
    expect(o.data).toBe('https://e/r/abc');
    expect(o.dotsOptions.color).toBe('#111111');
    expect(o.dotsOptions.type).toBe('rounded');
    expect(o.backgroundOptions.color).toBe('#eeeeee');
  });

  it('only includes image options when a logo is present', () => {
    expect(buildQrOptions({ data: 'x' }).image).toBeUndefined();
    expect(buildQrOptions({ data: 'x', logoUrl: '/u/a.png' }).image).toBe(
      '/u/a.png'
    );
  });
});
