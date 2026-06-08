'use client';

import { useState } from 'react';
import { CopyIcon, CheckIcon } from '@/components/icons';

export default function CopyButton({ text, className = 'btn btn-ghost btn-sm' }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <button type="button" className={className} onClick={copy} title="Copy link">
      {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
    </button>
  );
}
