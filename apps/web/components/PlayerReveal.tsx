'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { SQUAD_SIZE } from '@flipkick/domain';
import { flagEmoji, STAT_LABELS, type Player, type Stats } from '../lib/players';
import { isMuted, setCrowd, setMuted, sfx, unlockAudio } from '../lib/sound';
import { Crest, Portrait } from './Art';
import LineupPitch from './LineupPitch';

// Reveal stages for one card, in order. Each stage replaces the last.
type Stage = 'back' | 'flag' | 'club' | 'stats' | 'portrait' | 'full';
interface View { stage: Stage; progress: number } // progress 0..1 drives the stats growth
const START: View = { stage: 'back', progress: 0 };

const wait = (ms: number, skipRef: { current: boolean }) =>
  new Promise<void>((resolve) => setTimeout(resolve, skipRef.current ? 0 : ms));

export default function PlayerReveal() {
  const reduce = useReducedMotion();
  const [dealt, setDealt] = useState(0);
  const [squad, setSquad] = useState<Player[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [batch, setBatch] = useState<Player[]>([]);
  const [views, setViews] = useState<View[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [phase, setPhase] = useState<'idle' | 'running' | 'group' | 'done'>('idle');
  const [muteState, setMuteState] = useState(false);
  const skipRef = useRef(false);
  const runRef = useRef(0);

  const isDone = squad.length >= SQUAD_SIZE;
  const busy = phase === 'running' || phase === 'group';

  const patch = (i: number, change: Partial<View>) =>
    setViews((v) => v.map((x, j) => (j === i ? { ...x, ...change } : x)));

  const vibrate = (ms: number | number[]) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms);
  };

  const toggleMute = () => {
    unlockAudio();
    const next = !isMuted();
    setMuted(next);
    setMuteState(next);
  };

  async function revealCard(run: number, cards: Player[], i: number) {
    const card = cards[i]!;
    const alive = () => runRef.current === run;
    setActiveIndex(i);

    // 1. Flip, show nationality flag only.
    sfx.flip();
    patch(i, { stage: 'flag' });
    await wait(1100, skipRef);
    if (!alive()) return;

    // 2. Club crest only (flag hidden).
    sfx.nation();
    patch(i, { stage: 'club' });
    await wait(1000, skipRef);
    if (!alive()) return;

    // 3. Stats grow from 0 to their values.
    patch(i, { stage: 'stats', progress: 0 });
    const steps = 20;
    for (let s = 1; s <= steps; s++) {
      if (!alive()) return;
      patch(i, { progress: s / steps });
      if (s % 4 === 0) sfx.tick();
      await wait(60, skipRef);
    }
    await wait(300, skipRef);
    if (!alive()) return;

    // 4. Portrait frame only.
    sfx.flip();
    patch(i, { stage: 'portrait' });
    await wait(1000, skipRef);
    if (!alive()) return;

    // 5. Full card, with overall, name, position and club.
    sfx.club();
    patch(i, { stage: 'full' });
    if (card.rarity === 'legendary') {
      sfx.legendaryChord();
      vibrate([60, 40, 120]);
    } else if (card.rarity === 'epic') {
      vibrate(60);
    } else {
      vibrate(15);
    }
    setCrowd(0.25 + i * 0.25, 0.8);
    await wait(900, skipRef);
  }

  // Restore the server-held squad on load, so a refresh keeps progress.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/reveal', { cache: 'no-store' })
      .then((r) => r.json() as Promise<{ dealt: number; cards: Player[] }>)
      .then((data) => {
        if (cancelled) return;
        setSquad(data.cards);
        setDealt(data.dealt);
        if (data.cards.length >= SQUAD_SIZE) setPhase('done');
      })
      .catch(() => { if (!cancelled) setError('Could not load your squad. Check your connection and refresh.'); })
      .finally(() => { if (!cancelled) setLoaded(true); });
    return () => { cancelled = true; };
  }, []);

  async function openPack() {
    if (busy || isDone || !loaded) return;
    unlockAudio();
    const run = ++runRef.current;
    skipRef.current = false;
    let cards: Player[];
    try {
      const res = await fetch('/api/reveal', { method: 'POST' });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { dealt: number; cards: Player[] };
      cards = data.cards;
      setDealt(data.dealt);
      setError(null);
    } catch {
      setError('Could not open the pack. Try again.');
      return;
    }
    if (cards.length === 0) return;
    setBatch(cards);
    setViews(cards.map(() => ({ ...START })));
    setPhase('running');
    sfx.packShake();
    vibrate([30, 40, 30]);
    await wait(700, skipRef);
    sfx.deal();

    for (let i = 0; i < cards.length; i++) {
      if (runRef.current !== run) return;
      await revealCard(run, cards, i);
    }
    if (runRef.current !== run) return;

    setPhase('group');
    setActiveIndex(-1);
    setCrowd(1, 0.4);
    sfx.legendaryChord();
    await wait(1800, skipRef);
    setCrowd(0.3, 2.5);
    const next = [...squad, ...cards];
    setSquad(next);
    if (next.length >= SQUAD_SIZE) {
      sfx.squadComplete();
      setPhase('done');
    } else {
      setPhase('idle');
    }
  }

  const fmtAvg = (cards: Player[]) => Math.round(cards.reduce((s, c) => s + c.rating, 0) / Math.max(1, cards.length));

  return (
    <section className="reveal">
      <header className="topbar">
        <div className="brand">Flipkick</div>
        <button className="mute" onClick={toggleMute} aria-pressed={muteState}>
          {muteState ? 'Sound off' : 'Sound on'}
        </button>
      </header>

      <div className="hero">
        <h1>Build your squad</h1>
        <p>Open a pack. Meet your players. Fill all 22 spots.</p>
      </div>

      <div className="progress" role="progressbar" aria-label="Squad progress" aria-valuemin={0} aria-valuemax={SQUAD_SIZE} aria-valuenow={squad.length}>
        <motion.div className="progress-fill" animate={{ width: `${(squad.length / SQUAD_SIZE) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        <span>{squad.length} / {SQUAD_SIZE}</span>
      </div>

      {error && <p role="alert" className="muted reveal-error">{error}</p>}
      {!isDone && phase === 'idle' && (
        <motion.button className="pack" onClick={openPack} whileHover={reduce ? undefined : { scale: 1.04 }} whileTap={reduce ? undefined : { scale: 0.96 }} aria-label="Open pack of three players">
          <span className="pack-glow" aria-hidden />
          <span className="pack-label">Open pack · {dealt}/{SQUAD_SIZE} dealt</span>
        </motion.button>
      )}

      {busy && (
        <div className="running">
          <span className="status" role="status" aria-live="polite">{phase === 'group' ? 'The pack is in!' : `Player ${activeIndex + 1} of ${batch.length}`}</span>
          <button type="button" className="skip" aria-label="Skip the reveal animation" onClick={() => { skipRef.current = true; }}>Skip</button>
        </div>
      )}

      {batch.length > 0 && (
        <div className={`row ${phase === 'group' ? 'group' : ''}`}>
          {batch.map((card, i) => (
            <FlipCard key={card.id} card={card} view={views[i] ?? START} active={i === activeIndex} />
          ))}
        </div>
      )}

      {phase === 'group' && batch.length > 0 && (
        <motion.p className="summary" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          Pack average: <strong>{fmtAvg(batch)}</strong>
        </motion.p>
      )}

      {isDone && <LineupPitch squad={squad} />}

      {isDone && (
        <motion.div className="squad" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <h2>Squad complete</h2>
          <div className="squad-grid">
            {squad.map((c) => (
              <div key={c.id} className={`mini rarity-${c.rarity}`}>
                <span>{c.rating}</span>
                <small>{c.pos} {flagEmoji(c.nation.code)}</small>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </section>
  );
}

function FlipCard({ card, view, active }: { card: Player; view: View; active: boolean }) {
  const { stage, progress } = view;
  const showBack = stage === 'back';
  return (
    <div className="fpersp">
    <motion.div
      className={`fcard rarity-${card.rarity} ${active ? 'is-active' : ''}`}
      animate={{ rotateY: showBack ? 0 : 180, scale: active ? 1.06 : 1 }}
      transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div className="face back"><span className="crest">FK</span></div>
      <div className="face front">
        {stage === 'flag' && (
          <motion.div className="only flag-only" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <span className="big-flag">{flagEmoji(card.nation.code)}</span>
            <span className="only-label">{card.nation.name}</span>
          </motion.div>
        )}
        {stage === 'club' && (
          <motion.div className="only" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Crest name={card.club} size={120} />
          </motion.div>
        )}
        {stage === 'stats' && (
          <div className="only stats-only">
            {(Object.keys(STAT_LABELS) as (keyof Stats)[]).map((k) => {
              const value = Math.round(card.stats[k] * progress);
              return (
                <div key={k} className="stat">
                  <span>{STAT_LABELS[k]}</span>
                  <div className="bar"><i style={{ width: `${value}%` }} /></div>
                  <b>{value}</b>
                </div>
              );
            })}
          </div>
        )}
        {stage === 'portrait' && (
          <motion.div className="only" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Portrait seed={card.id} size={150} />
          </motion.div>
        )}
        {stage === 'full' && (
          <motion.div className="full" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="full-top">
              <div className="ovr">{card.rating}</div>
              <div className="pos">{card.pos}</div>
            </div>
            <div className="art">
              <Portrait seed={card.id} size={100} />
            </div>
            <div className="name">{card.name}</div>
            <div className="full-meta">
              <span className="nation">
                <span className="flag">{flagEmoji(card.nation.code)}</span>
                <span>{card.nation.name}</span>
              </span>
              <span className="club-row">
                <Crest name={card.club} size={18} />
                <span>{card.club}</span>
              </span>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
    </div>
  );
}
