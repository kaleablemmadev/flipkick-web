'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { loadCommunities, tierOf, type Community } from '@/lib/communities';

export default function CommunityList() {
  const [list, setList] = useState<Community[]>([]);
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setList(loadCommunities());
    setReady(true);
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

      {ready && shown.length === 0 && (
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
