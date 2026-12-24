'use client';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { loadCommunities, nextTier, tierOf, type Community } from '@/lib/communities';
import { TIERS } from '@flipkick/domain';

export default function CommunityDetail({ id }: { id: string }) {
  const [community, setCommunity] = useState<Community | null | undefined>(undefined);

  useEffect(() => {
    setCommunity(loadCommunities().find((c) => c.id === id) ?? null);
  }, [id]);

  if (community === undefined) return <p className="muted page-pad">Loading…</p>;
  if (community === null) notFound();

  const tier = tierOf(community);
  const next = nextTier(community.members);
  const current = TIERS.find((t) => t.name === tier)!;
  const span = next ? next.needed + (community.members - current.minMembers) : 1;
  const pct = next ? Math.min(100, ((community.members - current.minMembers) / span) * 100) : 100;

  return (
    <section className="cpage">
      <Link href="/communities" className="back">← Communities</Link>

      <header className="detail-hero">
        <div>
          <span className={`tier tier-${tier.toLowerCase()}`}>{tier}</span>
          <h1>{community.name}</h1>
          <p className="lede">{community.description}</p>
          <p className="muted">Owner {community.owner} · Cap {community.cap}</p>
        </div>
        <div className="detail-actions">
          <button className="btn primary" disabled={community.pending}>
            {community.pending ? 'Enter season (opens at 100)' : 'Enter season'}
          </button>
          <button className="btn ghost">Invite</button>
        </div>
      </header>

      <div className="stat-grid">
        <div className="stat-card"><span>Members</span><b>{community.members.toLocaleString()}</b></div>
        <div className="stat-card"><span>Your points</span><b>{community.myPoints}</b></div>
        <div className="stat-card"><span>Your rank</span><b>{community.myRank ? `#${community.myRank}` : '—'}</b></div>
        <div className="stat-card"><span>Season</span><b className="small">{community.season}</b></div>
      </div>

      <div className="tier-progress">
        <div className="row-between">
          <span>{tier}</span>
          <span className="muted">{next ? `${next.needed} more members to ${next.name}` : 'Top tier reached'}</span>
        </div>
        <div className="track"><motion.i initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease: 'easeOut' }} /></div>
      </div>
    </section>
  );
}
