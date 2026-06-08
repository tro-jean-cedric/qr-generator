import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getBaseUrl } from '@/lib/baseUrl';
import QrPreview from '@/components/QrPreview';
import ScansTable from '@/components/ScansTable';
import CodeActions from '@/components/CodeActions';
import CopyButton from '@/components/CopyButton';
import { EditIcon, ArrowLeftIcon, ExternalIcon, ChartIcon } from '@/components/icons';

export const dynamic = 'force-dynamic';

export default async function CodeDetailPage({ params }) {
  const code = await prisma.qrCode.findUnique({
    where: { id: params.id },
    include: { scans: { orderBy: { createdAt: 'desc' }, take: 50 } },
  });
  if (!code) notFound();

  const shortUrl = `${getBaseUrl()}/r/${code.slug}`;
  const logoUrl = code.logoPath ? `/uploads/${code.logoPath}` : undefined;

  return (
    <div className="fade-in">
      <Link href="/dashboard" className="breadcrumb">
        <ArrowLeftIcon size={14} /> Codes
      </Link>

      <div className="page-header">
        <div>
          <h1>{code.title}</h1>
          <div className="flex" style={{ gap: 10, marginTop: 8 }}>
            {code.active ? (
              <span className="badge badge-active">Active</span>
            ) : (
              <span className="badge badge-inactive">Inactive</span>
            )}
            <span className="link-pill">/r/{code.slug}</span>
          </div>
        </div>
        <Link className="btn btn-secondary" href={`/dashboard/${code.id}/edit`}>
          <EditIcon size={16} /> Edit
        </Link>
      </div>

      <div className="grid cols-2">
        <div className="card card-pad">
          <h2 style={{ textAlign: 'center' }}>QR code</h2>
          <QrPreview
            data={shortUrl}
            fgColor={code.fgColor}
            bgColor={code.bgColor}
            dotStyle={code.dotStyle}
            logoUrl={logoUrl}
            slug={code.slug}
            size={280}
            showSizeControl
            allowDownload
          />
          <div
            className="flex"
            style={{ justifyContent: 'center', marginTop: 20 }}
          >
            <span className="link-pill truncate">{shortUrl}</span>
            <CopyButton text={shortUrl} />
          </div>
        </div>

        <div className="grid" style={{ gap: 18, alignContent: 'start' }}>
          <div className="card card-pad">
            <div className="stat">
              <span className="stat-label">Total scans</span>
              <span className="stat-value">{code.scanCount}</span>
            </div>
          </div>

          <div className="card card-pad">
            <div className="meta-row">
              <div>
                <div className="meta-k">Destination</div>
                <div className="meta-v">
                  <a href={code.targetUrl} target="_blank" rel="noreferrer">
                    {code.targetUrl} <ExternalIcon size={12} />
                  </a>
                </div>
              </div>
              <div>
                <div className="meta-k">Status</div>
                <div className="meta-v">
                  {code.active ? (
                    <span className="badge badge-active">Active</span>
                  ) : (
                    <span className="badge badge-inactive">Inactive</span>
                  )}
                </div>
              </div>
            </div>
            <div
              style={{
                marginTop: 18,
                borderTop: '1px solid var(--border)',
                paddingTop: 16,
              }}
            >
              <CodeActions id={code.id} active={code.active} />
            </div>
          </div>
        </div>
      </div>

      <div className="card mt" style={{ overflow: 'hidden' }}>
        <div className="card-head">
          <span className="flex" style={{ gap: 8, fontWeight: 650 }}>
            <ChartIcon size={16} /> Recent scans
          </span>
          <span className="muted" style={{ fontSize: 13 }}>
            {code.scans.length} shown
          </span>
        </div>
        <ScansTable scans={code.scans} />
      </div>
    </div>
  );
}
