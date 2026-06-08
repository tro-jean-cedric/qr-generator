'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PowerIcon, TrashIcon } from '@/components/icons';

export default function CodeActions({ id, active }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    await fetch(`/api/codes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !active }),
    });
    setBusy(false);
    router.refresh();
  }

  async function remove() {
    if (
      !window.confirm(
        'Delete this QR code? This cannot be undone and the printed code will stop working.'
      )
    ) {
      return;
    }
    setBusy(true);
    const res = await fetch(`/api/codes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      router.push('/dashboard');
      router.refresh();
    } else {
      setBusy(false);
    }
  }

  return (
    <div className="flex gap-sm flex-wrap">
      <button
        className="btn btn-secondary btn-sm"
        type="button"
        disabled={busy}
        onClick={toggle}
      >
        <PowerIcon size={15} /> {active ? 'Deactivate' : 'Activate'}
      </button>
      <button
        className="btn btn-danger btn-sm"
        type="button"
        disabled={busy}
        onClick={remove}
      >
        <TrashIcon size={15} /> Delete
      </button>
    </div>
  );
}
