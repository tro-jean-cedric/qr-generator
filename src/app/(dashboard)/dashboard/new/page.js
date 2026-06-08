import Link from 'next/link';
import CodeForm from '@/components/CodeForm';
import { getBaseUrl } from '@/lib/baseUrl';
import { ArrowLeftIcon } from '@/components/icons';

export const dynamic = 'force-dynamic';

export default function NewCodePage() {
  const baseUrl = getBaseUrl();

  return (
    <div className="fade-in">
      <Link href="/dashboard" className="breadcrumb">
        <ArrowLeftIcon size={14} /> Codes
      </Link>
      <div className="page-header">
        <div>
          <h1>Create a QR code</h1>
          <div className="sub">
            Style it on the left — the preview updates live as you go.
          </div>
        </div>
      </div>
      <CodeForm mode="create" initial={null} baseUrl={baseUrl} />
    </div>
  );
}
