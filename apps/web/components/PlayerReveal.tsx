'use client';

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import type { Candidate } from '@flipkick/domain';
import { drawBatch, seededRandom, SQUAD_SIZE } from '@flipkick/domain';
import { isMuted, setMuted, sfx, unlockAudio } from '../lib/sound';

type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

const POSITIONS = ['GK', 'DEF', 'MID', 'FWD'] as const;
const NAMES = ['Salah', 'Haaland', 'Saka', 'Palmer', 'Rice', 'Saliba', 'Watkins', 'Son', 'Gvardiol', 'Isak', 'Bruno', 'Odegaard', 'Foden', 'Alisson', 'Pedro', 'Gordon'];

function rarityOf(rating: number): Rarity {
  if (rating >= 90) return 'legendary';
  if (rating >= 82) return 'epic';
  if (rating >= 72) return 'rare';
  return 'common';
}

function makePool(): (Candidate & { name: string; pos: string; rarity: Rarity })[] {
  return Array.from({ length: 60 }, (_, i) => {
    const rating = 45 + ((i * 37) % 55);
    return {
      id: `player-${i + 1}`,
      rating,
      name: `${NAMES[i % NAMES.length]} ${Math.floor(i / NAMES.length) + 1}`,
      pos: POSITIONS[i % 4]!,
      rarity: rarityOf(rating),
    };
  });
}

type Card = ReturnType<typeof makePool>[number];

function Particles({ rarity, burstKey }: { rarity: Rarity; burstKey: number }) {
  const count = rarity === 'legendary' ? 28 : rarity === 'epic' ? 18 : 10;
  const pieces = useMemo(
    () => Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const dist = 90 + Math.random() * 70;
      return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, delay: Math.random() * 0.08 };
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [burstKey, count],
  );
  return (
    <div className="particles" aria-hidden>
      {pieces.map((p, i) => (
        <motion.span
          key={`${burstKey}-${i}`}
          className={`spark spark-${rarity}`}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.2 }}
          transition={{ duration: 0.9, ease: 'easeOut', delay: p.delay }}
        />
      ))}
    </div>
  );
}

function PlayerCard({ card, flipped, reduce, burst }: { card: Card; flipped: boolean; reduce: boolean | null; burst: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [12, -12]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-12, 12]), { stiffness: 200, damping: 18 });
  const shine = useTransform(mx, [0, 1], ['0%', '100%']);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => { mx.set(0.5); my.set(0.5); };

  return (
    <div className="card-slot">
      <motion.div
        ref={ref}
        className={`card rarity-${card.rarity}`}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX: reduce ? 0 : rx, rotateY: reduce ? 0 : ry, transformStyle: 'preserve-3d' }}
        initial={false}
        animate={{ rotateY: flipped ? 0 : 180 }}
        transition={{ duration: reduce ? 0 : 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="face back">
          <span className="crest">FK</span>
        </div>
        <div className="face front">
          <div className="card-top">
            <span className="rating">{card.rating}</span>
            <span className="pos">{card.pos}</span>
          </div>
          <div className="avatar" aria-hidden>{card.name.split(' ')[0]!.slice(0, 2).toUpperCase()}</div>
          <div className="name">{card.name}</div>
          <motion.div className="shine" style={{ left: shine }} aria-hidden />
        </div>
      </motion.div>
      {flipped && card.rarity !== 'common' && <Particles rarity={card.rarity} burstKey={burst} />}
    </div>
  );
}

export default function PlayerReveal() {
  const reduce = useReducedMotion();
  const [rand] = useState(() => seededRandom(Date.now()));
  const [pool, setPool] = useState(makePool);
  const [squad, setSquad] = useState<Card[]>([]);
  const [batch, setBatch] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<number>(0);
  const [phase, setPhase] = useState<'idle' | 'shaking' | 'dealt' | 'done'>('idle');
  const [burst, setBurst] = useState(0);
  const [shake, setShake] = useState(false);

  const done = squad.length >= SQUAD_SIZE;
  const progress = squad.length / SQUAD_SIZE;

  const [muteState, setMuteState] = useState(false);
  const toggleMute = () => {
    unlockAudio();
    const next = !isMuted();
    setMuted(next);
    setMuteState(next);
  };

  const vibrate = (ms: number | number[]) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms);
  };

  const openPack = () => {
    unlockAudio();
    if (phase === 'shaking' || done || pool.length === 0) return;
    sfx.packShake();
    const result = drawBatch(pool, rand);
    setBatch(result.batch as Card[]);
    setPool(result.rest as Card[]);
    setFlipped(0);
    setPhase('shaking');
    vibrate([30, 40, 30]);
    setTimeout(() => {
      setPhase('dealt');
      sfx.deal();
      setTimeout(() => flipNext(0, result.batch as Card[]), reduce ? 0 : 450);
    }, reduce ? 0 : 650);
  };

  const flipNext = (index: number, cards: Card[]) => {
    const card = cards[index];
    if (!card) {
      setSquad((s) => [...s, ...cards]);
      if (squad.length + cards.length >= SQUAD_SIZE) sfx.squadComplete();
      setPhase(squad.length + cards.length >= SQUAD_SIZE ? 'done' : 'idle');
      return;
    }
    setFlipped(index + 1);
    setBurst((b) => b + 1);
    const sound = { common: sfx.flipCommon, rare: sfx.flipRare, epic: sfx.flipEpic, legendary: sfx.flipLegendary }[card.rarity];
    sound();
    if (card.rarity === 'legendary') {
      setShake(true);
      vibrate([60, 40, 120]);
      setTimeout(() => setShake(false), 500);
    } else if (card.rarity === 'epic') {
      vibrate(60);
    } else {
      vibrate(15);
    }
    setTimeout(() => flipNext(index + 1, cards), reduce ? 0 : 750);
  };

  return (
    <section className={`reveal ${shake ? 'screen-shake' : ''}`}>
      <header className="topbar">
        <div className="brand">Flipkick</div>
        <button className="mute" onClick={toggleMute} aria-pressed={muteState} aria-label={muteState ? 'Unmute sound' : 'Mute sound'}>
          {muteState ? 'Sound off' : 'Sound on'}
        </button>
      </header>
      <div className="hero">
        <h1>Build your squad</h1>
        <p>Open packs, flip your players, and fill all 22 spots.</p>
      </div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={SQUAD_SIZE} aria-valuenow={squad.length}>
        <motion.div className="progress-fill" animate={{ width: `${progress * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        <span>{squad.length} / {SQUAD_SIZE}</span>
      </div>

      {!done && (
        <motion.button
          className={`pack ${phase === 'shaking' ? 'is-shaking' : ''}`}
          onClick={openPack}
          disabled={phase === 'shaking' || phase === 'dealt'}
          whileHover={reduce ? undefined : { scale: 1.04 }}
          whileTap={reduce ? undefined : { scale: 0.96 }}
          aria-label="Open pack of three players"
        >
          <span className="pack-glow" aria-hidden />
          <span className="pack-label">{phase === 'idle' ? 'Open pack' : 'Opening…'}</span>
        </motion.button>
      )}

      <div className="batch">
        <AnimatePresence>
          {batch.map((card, i) => (
            <motion.div
              key={card.id + '-' + burst}
              initial={{ y: -120, opacity: 0, scale: 0.6, rotate: -8 }}
              animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, y: 40, transition: { duration: 0.25 } }}
              transition={{ type: 'spring', stiffness: 220, damping: 20, delay: reduce ? 0 : i * 0.08 }}
            >
              <PlayerCard card={card} flipped={i < flipped} reduce={reduce} burst={burst} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {done && (
        <motion.div className="squad" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <h2>Squad complete</h2>
          <div className="squad-grid">
            {squad.map((c) => (
              <motion.div key={c.id} layoutId={c.id} className={`mini rarity-${c.rarity}`} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <span>{c.rating}</span>
                <small>{c.pos}</small>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </section>
  );
}
