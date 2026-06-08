'use client';

import { useRouter } from 'next/navigation';
import { LogoutIcon } from '@/components/icons';

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }

  return (
    <button className="btn btn-ghost btn-sm" onClick={logout} title="Log out">
      <LogoutIcon size={16} />
      <span>Log out</span>
    </button>
  );
}
