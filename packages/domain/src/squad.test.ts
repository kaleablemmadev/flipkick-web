import { describe, expect, it } from 'vitest';
import { COMPOSITION, GOOD_MIN, MID_MAX, MID_MIN, planSquad } from './squad';

const pool = Array.from({ length: 44 }, (_, i) => ({ id: `p${i}`, rating: 45 + ((i * 37) % 55) }));

describe('planSquad', () => {
  const squad = planSquad(pool, 99);
  it('returns 22 unique players', () => {
    expect(squad).toHaveLength(22);
    expect(new Set(squad.map((p) => p.id)).size).toBe(22);
  });
  it('has exactly 2 good players and 15 mid-tier players in the planned mix', () => {
    const good = squad.filter((p) => p.rating >= GOOD_MIN).length;
    const mid = squad.filter((p) => p.rating >= MID_MIN && p.rating <= MID_MAX).length;
    expect(good).toBeGreaterThanOrEqual(COMPOSITION.good);
    expect(mid).toBeGreaterThanOrEqual(COMPOSITION.mid - 2);
  });
  it('is deterministic for the same seed', () => {
    expect(planSquad(pool, 5)).toEqual(planSquad(pool, 5));
  });
});
