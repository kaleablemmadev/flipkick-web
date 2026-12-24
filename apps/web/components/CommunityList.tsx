'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { tierOf, type Community } from '@/lib/communities';

export default function CommunityList() {
  const [list, setList] = useState<Community[]>([]);
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(true);

  useEffect(() => {
    fetch('/api/communities', { cache: 'no-store' })
      .then((r) => r.json() as Promise<{ communities: Community[]; signedIn: boolean }>)
      .then((d) => { setList(d.communities); setSignedIn(d.signedIn); })
      .catch(() => setList([]))
      .finally(() => setReady(true));
  }, []);

  const shown = useMemo(
    () => list.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase())),
    [list, query],
  );

  return (
    <section className="cpage">
      <header className="cpage-head">
        <div>
          <h1>Communities</h1>
          <p className="lede">Premier League. Join several, but each keeps its own squad and points.</p>
        </div>
        <Link href="/communities/new" className="btn primary">Create</Link>
      </header>

      <label className="search">
        <span className="sr-only">Search communities</span>
        <input
          type="search"
          placeholder="Search by name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      {!ready && <p className="muted">Loading…</p>}
      {ready && !signedIn && (
        <div className="empty-state">
          <p className="muted">Sign in to see the communities you have joined.</p>
          <Link className="btn primary" href="/account">Sign in</Link>
        </div>
      )}

      {ready && signedIn && shown.length === 0 && (
        <div className="empty">
          <p>No communities match “{query}”.</p>
          <Link href="/communities/new" className="btn ghost">Create one</Link>
        </div>
      )}

      <ul className="clist" role="list">
        {shown.map((c) => (
          <li key={c.id}>
            <Link href={`/communities/${c.id}`} className="ccard">
              <div className="ccard-top">
                <span className={`tier tier-${tierOf(c).toLowerCase()}`}>{tierOf(c)}</span>
                {c.pending && <span className="pill">Pending</span>}
              </div>
              <h2>{c.name}</h2>
              <p className="muted">{c.description}</p>
              <div className="ccard-meta">
                <span>{c.members.toLocaleString()} members</span>
                <span>{c.pending ? 'Not started' : `Rank #${c.myRank}`}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
