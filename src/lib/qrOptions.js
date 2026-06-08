// Allowed dot styles surfaced in the UI (a subset of qr-code-styling's options).
export const DOT_STYLES = [
  'square',
  'dots',
  'rounded',
  'extra-rounded',
  'classy',
  'classy-rounded',
];

// One-click palettes for the editor.
export const COLOR_PRESETS = [
  { name: 'Classic', fg: '#11151c', bg: '#ffffff' },
  { name: 'Indigo', fg: '#5a45e6', bg: '#ffffff' },
  { name: 'Midnight', fg: '#0f172a', bg: '#eef2ff' },
  { name: 'Ocean', fg: '#0e7490', bg: '#ecfeff' },
  { name: 'Forest', fg: '#15803d', bg: '#f0fdf4' },
  { name: 'Sunset', fg: '#db2777', bg: '#fff1f2' },
  { name: 'Mono', fg: '#374151', bg: '#f3f4f6' },
];

export const DOT_STYLE_LABELS = {
  square: 'Square',
  dots: 'Dots',
  rounded: 'Rounded',
  'extra-rounded': 'Extra round',
  classy: 'Classy',
  'classy-rounded': 'Classy round',
};

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

// Coerce a user-supplied color to a safe #rrggbb value, else the fallback.
export function sanitizeColor(value, fallback) {
  return typeof value === 'string' && HEX_COLOR.test(value)
    ? value.toLowerCase()
    : fallback;
}

// Coerce a user-supplied dot style to one of the allowed values.
export function sanitizeDotStyle(value) {
  return DOT_STYLES.includes(value) ? value : 'square';
}

/**
 * Build a qr-code-styling options object from a code's stored style fields.
 * `data` is the full short URL to encode. `type` ('canvas' | 'svg') is set by
 * the caller depending on whether it's rendering a preview or exporting.
 *
 * Error correction is bumped to 'H' when a logo is present so the centered
 * image doesn't make the code unscannable.
 */
export function buildQrOptions(
  { data, fgColor, bgColor, dotStyle, logoUrl },
  size = 256
) {
  const options = {
    width: size,
    height: size,
    data,
    margin: 8,
    qrOptions: {
      errorCorrectionLevel: logoUrl ? 'H' : 'M',
    },
    dotsOptions: {
      color: fgColor || '#000000',
      type: dotStyle || 'square',
    },
    backgroundOptions: {
      color: bgColor || '#ffffff',
    },
    cornersSquareOptions: {
      color: fgColor || '#000000',
    },
    cornersDotOptions: {
      color: fgColor || '#000000',
    },
  };

  if (logoUrl) {
    options.image = logoUrl;
    options.imageOptions = {
      // Logo is served same-origin, but set crossOrigin so canvas export
      // (PNG) is never blocked by a tainted canvas.
      crossOrigin: 'anonymous',
      margin: 6,
      imageSize: 0.32,
      hideBackgroundDots: true,
    };
  }

  return options;
}
