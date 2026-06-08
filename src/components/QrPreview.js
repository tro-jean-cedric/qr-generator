'use client';

import { useEffect, useRef, useState } from 'react';
import { buildQrOptions } from '@/lib/qrOptions';
import { DownloadIcon } from '@/components/icons';

// Renders a styled QR (color + optional logo) in the browser via qr-code-styling.
// Preview size is adjustable; downloads are always rendered at high resolution
// regardless of the on-screen size.
export default function QrPreview({
  data,
  fgColor,
  bgColor,
  dotStyle,
  logoUrl,
  slug = 'qr',
  size = 256,
  allowDownload = true,
  showSizeControl = false,
  frameless = false,
}) {
  const containerRef = useRef(null);
  const qrRef = useRef(null);
  const optsRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [displaySize, setDisplaySize] = useState(size);

  // Always keep the latest options available for high-res downloads.
  optsRef.current = { data, fgColor, bgColor, dotStyle, logoUrl };

  // When the parent controls the size (no slider), keep in sync.
  useEffect(() => {
    if (!showSizeControl) setDisplaySize(size);
  }, [size, showSizeControl]);

  // Create the instance once.
  useEffect(() => {
    let cancelled = false;
    import('qr-code-styling').then(({ default: QRCodeStyling }) => {
      if (cancelled) return;
      qrRef.current = new QRCodeStyling({
        ...buildQrOptions(optsRef.current, displaySize),
        type: 'canvas',
      });
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
        qrRef.current.append(containerRef.current);
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render on any style / data / size change — this is what makes it "live".
  useEffect(() => {
    if (qrRef.current) {
      qrRef.current.update(
        buildQrOptions({ data, fgColor, bgColor, dotStyle, logoUrl }, displaySize)
      );
    }
  }, [data, fgColor, bgColor, dotStyle, logoUrl, displaySize]);

  async function download(extension) {
    const { default: QRCodeStyling } = await import('qr-code-styling');
    const hi = new QRCodeStyling({
      ...buildQrOptions(optsRef.current, 1024),
      type: extension === 'svg' ? 'svg' : 'canvas',
    });
    hi.download({ name: `qr-${slug}`, extension });
  }

  const canvasBox = (
    <div
      ref={containerRef}
      className={ready ? undefined : 'qr-skeleton'}
      style={{ width: displaySize, height: displaySize }}
    />
  );

  return (
    <div className="qr-stage">
      {frameless ? canvasBox : <div className="qr-frame">{canvasBox}</div>}

      {showSizeControl && (
        <div className="range-row" style={{ width: '100%', maxWidth: 340, marginTop: 18 }}>
          <span className="subtle" style={{ fontSize: 12, fontWeight: 600 }}>
            Size
          </span>
          <input
            type="range"
            min={160}
            max={420}
            step={4}
            value={displaySize}
            onChange={(e) => setDisplaySize(Number(e.target.value))}
          />
          <span className="range-value">{displaySize}px</span>
        </div>
      )}

      {allowDownload && (
        <div className="flex gap-sm" style={{ marginTop: 16 }}>
          <button
            className="btn btn-secondary btn-sm"
            type="button"
            disabled={!ready}
            onClick={() => download('png')}
          >
            <DownloadIcon size={15} /> PNG
          </button>
          <button
            className="btn btn-secondary btn-sm"
            type="button"
            disabled={!ready}
            onClick={() => download('svg')}
          >
            <DownloadIcon size={15} /> SVG
          </button>
        </div>
      )}
    </div>
  );
}
