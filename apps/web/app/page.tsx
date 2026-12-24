import Link from 'next/link';

export default function Home() {
  return (
    <div className="home-hero">
      <p className="eyebrow">Premier League season</p>
      <h1>Build your squad. Beat your friends.</h1>
      <p className="lede">Open packs, meet your players, and climb the table in your community.</p>
      <div className="cta-row">
        <Link href="/reveal" className="btn primary">Open a pack</Link>
        <Link href="/communities" className="btn ghost">My communities</Link>
      </div>
    </div>
  );
}
