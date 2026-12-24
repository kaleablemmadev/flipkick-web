'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { loadCommunities, saveCommunities, slugify, type Community } from '@/lib/communities';

const CAPS = [100, 250, 500] as const;

export default function CreateCommunity() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [cap, setCap] = useState<(typeof CAPS)[number]>(100);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const trimmed = name.trim();
  const valid = trimmed.length >= 3 && trimmed.length <= 24;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return setError('Name must be 3 to 24 characters.');
    const list = loadCommunities();
    const id = slugify(trimmed);
    if (list.some((c) => c.id === id || c.name.toLowerCase() === trimmed.toLowerCase())) {
      return setError('A community with that name already exists.');
    }
    setSubmitting(true);
    const created: Community = {
      id, name: trimmed, description: description.trim() || 'New community.', members: 1, owner: 'You',
      myPoints: 1000, myRank: 1, season: 'Starts at 100 members', cap, pending: true,
    };
    saveCommunities([created, ...list]);
    router.push(`/communities/${id}`);
  }

  return (
    <section className="cpage narrow">
      <Link href="/communities" className="back">← Communities</Link>
      <h1>Create a community</h1>
      <p className="lede">It stays pending until 100 members join, then the season starts. You start with 1,000 points.</p>

      <form className="form" onSubmit={submit} noValidate>
        <label>
          <span>Name</span>
          <input value={name} onChange={(e) => { setName(e.target.value); setError(null); }} maxLength={24} placeholder="e.g. Harbour Hawks" autoFocus aria-invalid={!!error} aria-describedby="name-help" />
          <small id="name-help" className="muted">{trimmed.length}/24 · 3 to 24 characters</small>
        </label>

        <label>
          <span>Description <em className="muted">(optional)</em></span>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={140} rows={3} placeholder="What’s your community about?" />
        </label>

        <fieldset className="caps">
          <legend>Member cap</legend>
          {CAPS.map((c) => (
            <label key={c} className={`cap ${cap === c ? 'on' : ''}`}>
              <input type="radio" name="cap" value={c} checked={cap === c} onChange={() => setCap(c)} />
              <span>{c}</span>
            </label>
          ))}
        </fieldset>

        {error && <p role="alert" className="error">{error}</p>}

        <div className="form-actions">
          <Link href="/communities" className="btn ghost">Cancel</Link>
          <button type="submit" className="btn primary" disabled={!valid || submitting}>
            {submitting ? 'Creating…' : 'Create community'}
          </button>
        </div>
      </form>
    </section>
  );
}
