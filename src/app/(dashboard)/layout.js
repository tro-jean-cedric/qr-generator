import Link from 'next/link';
import { requireSession } from '@/lib/session';
import LogoutButton from '@/components/LogoutButton';
import { QrIcon, PlusIcon } from '@/components/icons';

export default async function DashboardLayout({ children }) {
  // Real security boundary: every dashboard page inherits this guard.
  await requireSession();

  return (
    <div>
      <header className="navbar">
        <Link className="brand" href="/dashboard">
          <span className="brand-mark">
            <QrIcon size={18} />
          </span>
          QR Generator
        </Link>
        <nav>
          <Link className="nav-link" href="/dashboard">
            Codes
          </Link>
          <Link className="btn btn-primary btn-sm" href="/dashboard/new">
            <PlusIcon size={15} /> New code
          </Link>
          <LogoutButton />
        </nav>
      </header>
      <main className="container">{children}</main>
    </div>
  );
}
