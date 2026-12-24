'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="empty-state" role="alert">
      <p className="eyebrow">Something went wrong</p>
      <h1>Half-time, but the game broke</h1>
      <p className="muted">Your progress is saved in this browser. Try again.</p>
      <button className="btn primary" onClick={reset}>Try again</button>
    </section>
  );
}
