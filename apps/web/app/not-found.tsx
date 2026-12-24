import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="empty-state" aria-labelledby="nf-title">
      <p className="eyebrow">404</p>
      <h1 id="nf-title">Off the pitch</h1>
      <p className="muted">This page doesn&apos;t exist. Head back to the game.</p>
      <Link className="btn primary" href="/">Back to home</Link>
    </section>
  );
}
