'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import type { Candidate } from '@flipkick/domain';
import { drawBatch, seededRandom, SQUAD_SIZE } from '@flipkick/domain';

const POOL: Candidate[] = Array.from({ length: 60 }, (_, i) => ({
  id: `player-${i + 1}`,
  rating: 40 + ((i * 37) % 60),
}));

export default function PlayerReveal() {
  const reduce = useReducedMotion();
  const [rand] = useState(() => seededRandom(Date.now()));
  const [pool, setPool] = useState<Candidate[]>(POOL);
  const [squad, setSquad] = useState<Candidate[]>([]);
  const [batch, setBatch] = useState<Candidate[]>([]);

  const reveal = () => {
    if (squad.length >= SQUAD_SIZE || pool.length === 0) return;
    const result = drawBatch(pool, rand);
    setBatch(result.batch);
    setSquad((s) => [...s, ...result.batch]);
    setPool(result.rest);
  };

  const done = squad.length >= SQUAD_SIZE;

  return (
    <section className="reveal">
      <p>{squad.length} / {SQUAD_SIZE} players</p>
      <AnimatePresence mode="popLayout">
        {batch.map((p, i) => (
          <motion.div
            key={p.id}
            className="card"
            initial={reduce ? false : { rotateY: 90, opacity: 0, y: 24 }}
            animate={{ rotateY: 0, opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: reduce ? 0 : i * 0.12, type: 'spring', stiffness: 260, damping: 22 }}
          >
            <span>{p.id}</span>
            <strong>{p.rating}</strong>
          </motion.div>
        ))}
      </AnimatePresence>
      <button onClick={reveal} disabled={done}>
        {done ? 'Squad complete' : 'Reveal next 3'}
      </button>
    </section>
  );
}
