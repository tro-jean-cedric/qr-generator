import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getBaseUrl } from '@/lib/baseUrl';
import CodeForm from '@/components/CodeForm';
import { ArrowLeftIcon } from '@/components/icons';

export const dynamic = 'force-dynamic';

export default async function EditCodePage({ params }) {
  const code = await prisma.qrCode.findUnique({ where: { id: params.id } });
  if (!code) notFound();

  // Pass only the fields the form needs (plain serializable values).
  const initial = {
    id: code.id,
    slug: code.slug,
    title: code.title,
    targetUrl: code.targetUrl,
    fgColor: code.fgColor,
    bgColor: code.bgColor,
    dotStyle: code.dotStyle,
    active: code.active,
    logoPath: code.logoPath,
  };

  return (
    <div className="fade-in">
      <Link href={`/dashboard/${code.id}`} className="breadcrumb">
        <ArrowLeftIcon size={14} /> {code.title}
      </Link>
      <div className="page-header">
        <div>
          <h1>Edit code</h1>
          <div className="sub">
            Changing the destination keeps the same QR image.
          </div>
        </div>
      </div>
      <CodeForm mode="edit" initial={initial} baseUrl={getBaseUrl()} />
    </div>
  );
}
