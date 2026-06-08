import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getBaseUrl } from '@/lib/baseUrl';
import CodeCard from '@/components/CodeCard';
import { PlusIcon, QrIcon } from '@/components/icons';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const codes = await prisma.qrCode.findMany({ orderBy: { createdAt: 'desc' } });
  const baseUrl = getBaseUrl();

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1>Your QR codes</h1>
          <div className="sub">
            {codes.length} code{codes.length === 1 ? '' : 's'} · change any
            destination without reprinting.
          </div>
        </div>
        <Link className="btn btn-primary" href="/dashboard/new">
          <PlusIcon size={16} /> New code
        </Link>
      </div>

      {codes.length === 0 ? (
        <div className="card empty">
          <div className="empty-icon">
            <QrIcon size={28} />
          </div>
          <h2 style={{ marginBottom: 6 }}>No QR codes yet</h2>
          <p className="muted" style={{ marginBottom: 18 }}>
            Create your first dynamic QR code to get started.
          </p>
          <Link className="btn btn-primary" href="/dashboard/new">
            <PlusIcon size={16} /> Create a code
          </Link>
        </div>
      ) : (
        <div className="cards-grid">
          {codes.map((c) => (
            <CodeCard
              key={c.id}
              baseUrl={baseUrl}
              code={{
                id: c.id,
                slug: c.slug,
                title: c.title,
                fgColor: c.fgColor,
                bgColor: c.bgColor,
                dotStyle: c.dotStyle,
                logoPath: c.logoPath,
                active: c.active,
                scanCount: c.scanCount,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
