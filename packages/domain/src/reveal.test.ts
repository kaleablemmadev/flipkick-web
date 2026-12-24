import { describe, expect, it } from 'vitest';
import { drawBatch, revealSquad, seededRandom, SQUAD_SIZE } from './reveal';

const pool = Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, rating: i }));

describe('revealSquad', () => {
  it('reveals exactly 22 players in batches of up to 3', () => {
    const batches = revealSquad(pool, 42);
    const flat = batches.flat();
    expect(flat).toHaveLength(SQUAD_SIZE);
    expect(new Set(flat.map((p) => p.id)).size).toBe(SQUAD_SIZE);
    batches.forEach((b) => expect(b.length).toBeLessThanOrEqual(3));
  });

  it('is deterministic for the same seed', () => {
    expect(revealSquad(pool, 7)).toEqual(revealSquad(pool, 7));
  });
});

describe('drawBatch', () => {
  it('always includes the strongest remaining player', () => {
    const { batch } = drawBatch(pool, seededRandom(1));
    expect(batch[0]!.id).toBe('p39');
  });
});
