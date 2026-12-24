'use client';

import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useRef, useState } from 'react';
import { drawBatch, seededRandom, SQUAD_SIZE } from '@flipkick/domain';
import { flagEmoji, makePool, STAT_LABELS, type Player, type Stats } from '../lib/players';
import { isMuted, setCrowd, setMuted, sfx, unlockAudio } from '../lib/sound';

// What is revealed so far for one card. Each card runs this sequence in order.
interface View {
  flipped: boolean;
  nation: boolean;
  overall: number; // counts up from 0
  stats: number;   // how many of the 5 stats are shown
  club: boolean;
}
const EMPTY_VIEW: View = { flipped: false, nation: false, overall: 0, stats: 0, club: false };

const wait = (ms: number, skipRef: { current: boolean }) =>
  new Promise<void>((resolve) => setTimeout(resolve, skipRef.current ? 0 : ms));

export default function PlayerReveal() {
  const reduce = useReducedMotion();
  const [rand] = useState(() => seededRandom(Date.now()));
  const [pool, setPool] = useState<Player[]>(makePool);
  const [squad, setSquad] = useState<Player[]>([]);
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
    sfx.flip();
    patch(i, { flipped: true });
    await wait(700, skipRef);
    if (!alive()) return;

    sfx.nation();
    patch(i, { nation: true });
    await wait(900, skipRef);
    if (!alive()) return;

    // Overall counts up, ticking as it goes.
    const steps = 24;
    for (let s = 1; s <= steps; s++) {
      if (!alive()) return;
      const value = Math.round((card.rating * s) / steps);
      patch(i, { overall: value });
      if (s % 3 === 0) sfx.tick();
      await wait(40, skipRef);
    }
    await wait(250, skipRef);
    if (!alive()) return;

    for (let s = 1; s <= 5; s++) {
      patch(i, { stats: s });
      sfx.tick();
      await wait(330, skipRef);
      if (!alive()) return;
    }

    sfx.club();
    patch(i, { club: true });
    if (card.rarity === 'legendary') {
      sfx.legendaryChord();
      vibrate([60, 40, 120]);
    } else if (card.rarity === 'epic') {
      vibrate(60);
    } else {
      vibrate(15);
    }
    // Crowd builds one card at a time.
    setCrowd(0.25 + i * 0.25, 0.8);
    await wait(900, skipRef);
  }

  async function openPack() {
    if (busy || isDone || pool.length === 0) return;
    unlockAudio();
    const run = ++runRef.current;
    skipRef.current = false;
    const result = drawBatch(pool, rand);
    const cards = result.batch as Player[];
    setPool(result.rest as Player[]);
    setBatch(cards);
    setViews(cards.map(() => ({ ...EMPTY_VIEW })));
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

    // Group moment: all three together with a full roar.
    setPhase('group');
    setActiveIndex(-1);
    setCrowd(1, 0.4);
    sfx.legendaryChord();
    await wait(1800, skipRef);
    setCrowd(0.3, 2.5);
    setSquad((s) => [...s, ...cards]);
    if (squad.length + cards.length >= SQUAD_SIZE) {
      sfx.squadComplete();
      setPhase('done');
    } else {
      setPhase('idle');
    }
  }

  const skip = () => {
    skipRef.current = true;
  };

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

      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={SQUAD_SIZE} aria-valuenow={squad.length}>
        <motion.div className="progress-fill" animate={{ width: `${(squad.length / SQUAD_SIZE) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        <span>{squad.length} / {SQUAD_SIZE}</span>
      </div>

      {!isDone && phase === 'idle' && (
        <motion.button className="pack" onClick={openPack} whileHover={reduce ? undefined : { scale: 1.04 }} whileTap={reduce ? undefined : { scale: 0.96 }} aria-label="Open pack of three players">
          <span className="pack-glow" aria-hidden />
          <span className="pack-label">Open pack</span>
        </motion.button>
      )}

      {busy && (
        <div className="running">
          <span className="status">
            {phase === 'group' ? 'The pack is in!' : `Player ${activeIndex + 1} of 3`}
          </span>
          <button className="skip" onClick={skip}>Skip</button>
        </div>
      )}

      {batch.length > 0 && (
        <div className={`row ${phase === 'group' ? 'group' : ''}`}>
          {batch.map((card, i) => (
            <FlipCard key={card.id} card={card} view={views[i] ?? EMPTY_VIEW} active={i === activeIndex} />
          ))}
        </div>
      )}

      {phase === 'group' && batch.length > 0 && (
        <motion.p className="summary" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          Pack average: <strong>{fmtAvg(batch)}</strong>
        </motion.p>
      )}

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
  return (
    <motion.div
      className={`fcard rarity-${card.rarity} ${active ? 'is-active' : ''}`}
      animate={{ rotateY: view.flipped ? 0 : 180, scale: active ? 1.06 : 1 }}
      transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div className="face back"><span className="crest">FK</span></div>
      <div className="face front">
        <div className="top">
          <div className="ovr">{view.overall || '--'}</div>
          <div className="pos">{view.club ? card.pos : '—'}</div>
        </div>
        <AnimatePresence>
          {view.nation && (
            <motion.div className="nation" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
              <span className="flag">{flagEmoji(card.nation.code)}</span>
              <span>{card.nation.name}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="name">{card.name}</div>
        <div className="stats">
          {(Object.keys(STAT_LABELS) as (keyof Stats)[]).map((k, idx) => (
            <div key={k} className="stat" style={{ opacity: view.stats > idx ? 1 : 0.15 }}>
              <span>{STAT_LABELS[k]}</span>
              <div className="bar"><motion.i animate={{ width: view.stats > idx ? `${card.stats[k]}%` : '0%' }} transition={{ duration: 0.3 }} /></div>
              <b>{view.stats > idx ? card.stats[k] : ''}</b>
            </div>
          ))}
        </div>
        <AnimatePresence>
          {view.club && (
            <motion.div className="club" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{card.club}</motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
