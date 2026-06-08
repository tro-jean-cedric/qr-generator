'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import QrPreview from '@/components/QrPreview';
import { DOT_STYLES, DOT_STYLE_LABELS, COLOR_PRESETS } from '@/lib/qrOptions';
import { normalizeUrl } from '@/lib/url';
import {
  LinkIcon,
  ImageIcon,
  CopyIcon,
  CheckIcon,
  AlertIcon,
  PowerIcon,
} from '@/components/icons';

// A small visual that hints at each dot style.
function DotGlyph({ style }) {
  const radius =
    {
      square: '1px',
      rounded: '4px',
      'extra-rounded': '7px',
      dots: '50%',
      classy: '1px 7px 1px 7px',
      'classy-rounded': '3px 8px 3px 8px',
    }[style] || '2px';
  return (
    <span
      style={{
        display: 'block',
        width: 14,
        height: 14,
        background: 'currentColor',
        borderRadius: radius,
      }}
    />
  );
}

export default function CodeForm({ mode, initial, baseUrl }) {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState(initial?.title || '');
  const [targetUrl, setTargetUrl] = useState(initial?.targetUrl || '');
  const [fgColor, setFgColor] = useState(initial?.fgColor || '#11151c');
  const [bgColor, setBgColor] = useState(initial?.bgColor || '#ffffff');
  const [dotStyle, setDotStyle] = useState(initial?.dotStyle || 'square');
  const [active, setActive] = useState(initial?.active ?? true);

  const [logoFile, setLogoFile] = useState(null);
  const [logoObjectUrl, setLogoObjectUrl] = useState(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Object URL lifecycle for the locally-selected logo preview.
  useEffect(() => {
    if (!logoFile) {
      setLogoObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(logoFile);
    setLogoObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  const slug = initial?.slug;
  const previewData = `${baseUrl}/r/${slug || 'preview'}`;
  const normalized = useMemo(() => normalizeUrl(targetUrl), [targetUrl]);

  const logoUrl = useMemo(() => {
    if (logoObjectUrl) return logoObjectUrl;
    if (!removeLogo && initial?.logoPath) return `/uploads/${initial.logoPath}`;
    return undefined;
  }, [logoObjectUrl, removeLogo, initial]);

  function acceptFile(file) {
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setError('Logo must be a PNG or JPEG image.');
      return;
    }
    setError('');
    setLogoFile(file);
    setRemoveLogo(false);
  }
  function onLogoChange(e) {
    acceptFile(e.target.files?.[0]);
  }
  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files?.[0]);
  }
  function clearLogo(e) {
    e?.stopPropagation();
    setLogoFile(null);
    setRemoveLogo(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function applyPreset(p) {
    setFgColor(p.fg);
    setBgColor(p.bg);
  }
  const presetActive = (p) =>
    p.fg.toLowerCase() === fgColor.toLowerCase() &&
    p.bg.toLowerCase() === bgColor.toLowerCase();

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(previewData);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard not available */
    }
  }

  async function uploadLogo(id) {
    const fd = new FormData();
    fd.append('logo', logoFile);
    const res = await fetch(`/api/codes/${id}/logo`, { method: 'POST', body: fd });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Logo upload failed');
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (mode === 'create') {
        const res = await fetch('/api/codes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, targetUrl, fgColor, bgColor, dotStyle }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to create code');
        if (logoFile) await uploadLogo(data.code.id);
        router.push(`/dashboard/${data.code.id}`);
        router.refresh();
      } else {
        const res = await fetch(`/api/codes/${initial.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, targetUrl, fgColor, bgColor, dotStyle, active }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to save changes');
        if (logoFile) {
          await uploadLogo(initial.id);
        } else if (removeLogo && initial.logoPath) {
          await fetch(`/api/codes/${initial.id}/logo`, { method: 'DELETE' });
        }
        router.push(`/dashboard/${initial.id}`);
        router.refresh();
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
      setSaving(false);
    }
  }

  return (
    <div className="grid cols-2 fade-in">
      {/* ----- Controls ----- */}
      <div className="card card-pad">
        <form onSubmit={onSubmit}>
          <div className="section">
            <div className="section-title">
              <LinkIcon size={14} /> Destination
            </div>
            <div className="field">
              <label className="label" htmlFor="title">
                Title
              </label>
              <input
                className="input"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Summer campaign"
                required
              />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="label" htmlFor="targetUrl">
                Destination URL
              </label>
              <input
                className="input"
                id="targetUrl"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="example.com/landing"
                required
              />
              {targetUrl.trim() ? (
                normalized ? (
                  <div className="hint">
                    <span className="hint-strong">Opens:</span> {normalized}
                  </div>
                ) : (
                  <div className="hint" style={{ color: 'var(--danger)' }}>
                    Enter a valid web address.
                  </div>
                )
              ) : (
                <div className="hint">
                  The QR encodes a short link — you can change this destination
                  anytime without reprinting.
                </div>
              )}
            </div>
          </div>

          <div className="section">
            <div className="section-title">Style</div>

            <div className="field">
              <label className="label">Palette</label>
              <div className="presets">
                {COLOR_PRESETS.map((p) => (
                  <button
                    type="button"
                    key={p.name}
                    className={`preset${presetActive(p) ? ' is-active' : ''}`}
                    onClick={() => applyPreset(p)}
                  >
                    <span className="preset-dots">
                      <span
                        className="preset-dot"
                        style={{ background: p.bg }}
                      />
                      <span
                        className="preset-dot"
                        style={{ background: p.fg }}
                      />
                    </span>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid cols-2" style={{ gap: 14 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="label">Foreground</label>
                <div className="color-control">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                  />
                  <span className="hexval">{fgColor}</span>
                </div>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="label">Background</label>
                <div className="color-control">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                  />
                  <span className="hexval">{bgColor}</span>
                </div>
              </div>
            </div>

            <div className="field" style={{ marginTop: 16, marginBottom: 0 }}>
              <label className="label">Dot style</label>
              <div className="chips">
                {DOT_STYLES.map((d) => (
                  <button
                    type="button"
                    key={d}
                    className={`chip${dotStyle === d ? ' is-active' : ''}`}
                    onClick={() => setDotStyle(d)}
                  >
                    <span className="chip-glyph">
                      <DotGlyph style={d} />
                    </span>
                    {DOT_STYLE_LABELS[d] || d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="section">
            <div className="section-title">
              <ImageIcon size={14} /> Logo
              <span
                style={{
                  textTransform: 'none',
                  letterSpacing: 0,
                  fontWeight: 500,
                  color: 'var(--text-subtle)',
                }}
              >
                · optional
              </span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              onChange={onLogoChange}
              style={{ display: 'none' }}
            />
            <div
              className={`dropzone${dragging ? ' is-drag' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="dz-thumb" src={logoUrl} alt="logo preview" />
              ) : (
                <span className="dz-icon">
                  <ImageIcon size={20} />
                </span>
              )}
              <div className="dz-text">
                {logoUrl ? (
                  <>
                    <strong>Logo added.</strong> Click to replace.
                  </>
                ) : (
                  <>
                    <strong>Click to upload</strong> or drag a PNG / JPEG here.
                  </>
                )}
              </div>
              {logoUrl && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  style={{ marginLeft: 'auto' }}
                  onClick={clearLogo}
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {mode === 'edit' && (
            <div className="section">
              <div className="section-title">
                <PowerIcon size={14} /> Status
              </div>
              <div className="chips">
                <button
                  type="button"
                  className={`chip${active ? ' is-active' : ''}`}
                  onClick={() => setActive(true)}
                >
                  Active
                </button>
                <button
                  type="button"
                  className={`chip${!active ? ' is-active' : ''}`}
                  onClick={() => setActive(false)}
                >
                  Inactive
                </button>
              </div>
              <p className="hint">
                Inactive codes show a “not available” page when scanned.
              </p>
            </div>
          )}

          {error && (
            <div className="error" style={{ marginTop: 20 }}>
              <AlertIcon size={16} />
              {error}
            </div>
          )}

          <div style={{ marginTop: 24 }}>
            <button
              className="btn btn-primary btn-block"
              type="submit"
              disabled={saving}
            >
              {saving
                ? 'Saving…'
                : mode === 'create'
                  ? 'Create QR code'
                  : 'Save changes'}
            </button>
          </div>
        </form>
      </div>

      {/* ----- Live preview ----- */}
      <div>
        <div className="card card-pad sticky-pane">
          <h2 style={{ textAlign: 'center' }}>Live preview</h2>
          <QrPreview
            data={previewData}
            fgColor={fgColor}
            bgColor={bgColor}
            dotStyle={dotStyle}
            logoUrl={logoUrl}
            slug={slug || 'preview'}
            size={260}
            showSizeControl
            allowDownload={mode === 'edit'}
          />
          <div style={{ marginTop: 20 }}>
            <div
              className="subtle"
              style={{
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 8,
                textAlign: 'center',
              }}
            >
              Encoded link
            </div>
            <div className="flex" style={{ justifyContent: 'center' }}>
              <span className="link-pill truncate">{previewData}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={copyUrl}
                title="Copy link"
              >
                {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
              </button>
            </div>
            {mode === 'create' && (
              <p className="hint" style={{ textAlign: 'center', marginTop: 12 }}>
                This is a style preview. Your permanent code is generated when
                you save.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
