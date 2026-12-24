'use client';

import { useEffect, useState, type FormEvent } from 'react';

type Mode = 'signin' | 'register';
interface Me { email: string; displayName: string }

export default function AccountForm() {
  const [mode, setMode] = useState<Mode>('signin');
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json() as Promise<{ user: Me | null }>)
      .then((d) => setMe(d.user))
      .catch(() => setMe(null));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const res = await fetch(`/api/auth/${mode === 'signin' ? 'login' : 'register'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { user?: Me; error?: string };
      if (!res.ok || !data.user) throw new Error(data.error ?? 'Something went wrong');
      setMe(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    setMe(null);
    setBusy(false);
  }

  if (me === undefined) return <p className="muted">Loading…</p>;

  if (me) {
    return (
      <div className="account-card">
        <p>Signed in as <b>{me.displayName}</b></p>
        <p className="muted">{me.email}</p>
        <button className="btn primary" onClick={signOut} disabled={busy}>Sign out</button>
      </div>
    );
  }

  return (
    <div className="account-card">
      <div className="segmented" role="tablist" aria-label="Account">
        <button role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'on' : ''} onClick={() => setMode('signin')}>Sign in</button>
        <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'on' : ''} onClick={() => setMode('register')}>Create account</button>
      </div>
      <form onSubmit={submit} className="form" noValidate>
        {mode === 'register' && (
          <label>Display name
            <input name="displayName" autoComplete="nickname" required minLength={2} maxLength={24} />
          </label>
        )}
        <label>Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>Password
          <input name="password" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} required minLength={8} />
        </label>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button className="btn primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
      </form>
    </div>
  );
}
