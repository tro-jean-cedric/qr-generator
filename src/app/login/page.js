'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QrIcon, AlertIcon } from '@/components/icons';

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.replace('/dashboard');
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Incorrect password');
        setLoading(false);
      }
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card fade-in">
        <div className="auth-logo">
          <QrIcon size={26} />
        </div>
        <h1 style={{ fontSize: 22 }}>Welcome back</h1>
        <p className="muted" style={{ marginTop: 6, marginBottom: 24 }}>
          Sign in to manage your QR codes.
        </p>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              className="input"
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </div>
          {error && (
            <div className="error">
              <AlertIcon size={16} />
              {error}
            </div>
          )}
          <button
            className="btn btn-primary btn-block"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
