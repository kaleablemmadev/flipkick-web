// Squad composition for a full 22-player squad (docs/decisions.md #11, updated):
// 2 good players, 5 random players from anywhere, and 15 mid-tier players.
import type { Candidate } from './reveal';
import { seededRandom } from './reveal';

export const GOOD_MIN = 82;
export const MID_MIN = 60;
export const MID_MAX = 81;
export const COMPOSITION = { good: 2, mid: 15, random: 5 } as const;

function takeRandom<T>(items: T[], n: number, rand: () => number): { picked: T[]; rest: T[] } {
  const rest = [...items];
  const picked: T[] = [];
  while (picked.length < n && rest.length > 0) {
    const idx = Math.floor(rand() * rest.length);
    picked.push(rest.splice(idx, 1)[0]!);
  }
  return { picked, rest };
}

/**
 * Plan a 22-player squad from the pool following the composition rule.
 * If a tier runs short, the gap is filled from the other tiers, so the squad is always complete.
 * Returns players in the order they should be revealed.
 */
export function planSquad<T extends Candidate>(pool: T[], seed: number): T[] {
  const rand = seededRandom(seed);
  const good = pool.filter((p) => p.rating >= GOOD_MIN);
  const mid = pool.filter((p) => p.rating >= MID_MIN && p.rating <= MID_MAX);
  const other = pool.filter((p) => p.rating < MID_MIN || p.rating > MID_MAX && p.rating < GOOD_MIN);

  const g = takeRandom(good, COMPOSITION.good, rand);
  const m = takeRandom(mid, COMPOSITION.mid, rand);
  const chosen = [...g.picked, ...m.picked];
  const leftovers = [...g.rest, ...m.rest, ...other];
  const r = takeRandom(leftovers, COMPOSITION.random, rand);
  let squad = [...chosen, ...r.picked];

  // Fill any shortfall (small pools) with whatever is left, best first.
  if (squad.length < 22) {
    const used = new Set(squad.map((p) => p.id));
    const extra = pool.filter((p) => !used.has(p.id)).sort((a, b) => b.rating - a.rating);
    squad = squad.concat(extra.slice(0, 22 - squad.length));
  }

  // Shuffle so good, mid and random players are spread across packs.
  const shuffled = takeRandom(squad, squad.length, rand).picked;
  return shuffled.slice(0, 22);
}
