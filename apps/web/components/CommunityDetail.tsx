'use client';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { nextTier, tierOf, type Community } from '@/lib/communities';

export const SEASON_ENTRY_POINTS = 100;
import { TIERS } from '@flipkick/domain';

export default function CommunityDetail({ id }: { id: string }) {
  const [community, setCommunity] = useState<Community | null | undefined>(undefined);
  const [confirming, setConfirming] = useState(false);
  const [joined, setJoined] = useState(false);

  const [signedIn, setSignedIn] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/communities/${encodeURIComponent(id)}`, { cache: 'no-store' })
      .then(async (r) => {
        if (r.status === 404) return setCommunity(null);
        const d = (await r.json()) as { community: Community; signedIn: boolean };
        setSignedIn(d.signedIn);
        setCommunity(d.community);
      })
      .catch(() => setCommunity(null));
  }, [id]);

  async function callApi(action: 'join' | 'enter') {
    setMessage(null);
    const res = await fetch(`/api/communities/${encodeURIComponent(id)}/${action}`, { method: 'POST' });
    const data = (await res.json()) as { community?: Community; error?: string };
    if (!res.ok || !data.community) throw new Error(data.error ?? 'Something went wrong');
    setCommunity(data.community);
    return data.community;
  }

  if (community === undefined) return <p className="muted page-pad">Loading…</p>;
  if (community === null) notFound();

  const join = async () => {
    try { await callApi('join'); } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not join'); }
  };

  const enter = async () => {
    try {
      await callApi('enter');
      setConfirming(false);
      setJoined(true);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not enter the season');
      setConfirming(false);
    }
  };

  const tier = tierOf(community);
  const canEnter = !community.pending && !community.entered;
  const short = community.myPoints < SEASON_ENTRY_POINTS;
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
          {!signedIn ? (
            <Link className="btn primary" href="/account">Sign in to join</Link>
          ) : !community.joined ? (
            <button className="btn primary" onClick={join}>Join community</button>
          ) : community.entered ? (
            <button className="btn primary" disabled>You’re in this season</button>
          ) : (
            <button className="btn primary" disabled={!canEnter} onClick={() => setConfirming(true)}>
              {community.pending ? 'Season opens at 100 members' : `Enter season · ${SEASON_ENTRY_POINTS} pts`}
            </button>
          )}
          <button className="btn ghost" onClick={() => navigator.clipboard?.writeText(window.location.href)}>Copy invite link</button>
        </div>
      </header>

      {message && <p role="alert" className="form-error">{message}</p>}

      <div className="stat-grid">
        <div className="stat-card"><span>Members</span><b>{community.members.toLocaleString()}</b></div>
        <div className="stat-card"><span>Your points</span><b>{community.myPoints}</b></div>
        <div className="stat-card"><span>Your rank</span><b>{community.myRank ? `#${community.myRank}` : '—'}</b></div>
        <div className="stat-card"><span>Season</span><b className="small">{community.season}</b></div>
      </div>

      {confirming && (
        <motion.div className="confirm" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} role="dialog" aria-label="Confirm season entry">
          <p>
            Enter the season for <b>{SEASON_ENTRY_POINTS} points</b>. You have {community.myPoints}.
            {short ? ' You don’t have enough points yet.' : ' Entry fees form the prize pool.'}
          </p>
          <div className="form-actions">
            <button className="btn ghost" onClick={() => setConfirming(false)}>Not now</button>
            <button className="btn primary" disabled={short} onClick={enter}>Confirm entry</button>
          </div>
        </motion.div>
      )}
      {joined && <p className="ok" role="status">You’re in. Good luck this season.</p>}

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
