'use client';

import Link from 'next/link';
import QrPreview from '@/components/QrPreview';
import { LinkIcon } from '@/components/icons';

export default function CodeCard({ code, baseUrl }) {
  const data = `${baseUrl}/r/${code.slug}`;
  const logoUrl = code.logoPath ? `/uploads/${code.logoPath}` : undefined;

  return (
    <Link className="code-card" href={`/dashboard/${code.id}`}>
      <div className="code-card-top">
        <QrPreview
          data={data}
          fgColor={code.fgColor}
          bgColor={code.bgColor}
          dotStyle={code.dotStyle}
          logoUrl={logoUrl}
          slug={code.slug}
          size={148}
          allowDownload={false}
          frameless
        />
      </div>
      <div className="code-card-body">
        <div className="code-card-title truncate">{code.title}</div>
        <span className="link-pill truncate">
          <LinkIcon size={13} />
          /r/{code.slug}
        </span>
        <div className="code-card-foot">
          <span className="muted" style={{ fontSize: 13 }}>
            {code.scanCount} scan{code.scanCount === 1 ? '' : 's'}
          </span>
          {code.active ? (
            <span className="badge badge-active">Active</span>
          ) : (
            <span className="badge badge-inactive">Inactive</span>
          )}
        </div>
      </div>
    </Link>
  );
}
